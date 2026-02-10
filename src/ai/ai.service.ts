import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI;
  private readonly logger = new Logger(AiService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('DEEPSEEK_API_KEY');

    if (!apiKey) {
      this.logger.error('DEEPSEEK_API_KEY is missing in .env file');
      throw new Error('DeepSeek API Key is missing');
    }

    // Initialize OpenAI client pointing to DeepSeek's base URL
    this.openai = new OpenAI({
      baseURL: 'https://api.deepseek.com',
      apiKey: apiKey,
    });
  }

  async classifyComplaint(complaintText: string) {
    try {
      const systemPrompt = `
        You are an AI assistant for 'Samadhan Setu'.
        Classify the complaint into one of these 5 Departments:
        1. "Public Works Department (PWD)" -> [Road Maintenance, Bridge Safety, Landslide Clearance]
        2. "Jal Sansthan (Water)" -> [Drinking Water Supply, Sewage/Drainage, Pipeline Repair]
        3. "Electricity (UPCL)" -> [Power Outage, Metering/Billing, Pole/Wire Safety]
        4. "Health & Family Welfare" -> [Hospital Hygiene, Doctor Availability, Medicine Stock]
        5. "Panchayati Raj" -> [Garbage Disposal, Street Lights, Birth/Death Certificates]

        OUTPUT FORMAT:
        Return ONLY a valid JSON object.
        {
          "department": "Name of Department",
          "sub_department": "Name of Sub-Department",
          "priority": "Critical/Medium/Low",
          "sentiment_score": 0.0 to 1.0 (1.0 being very negative),
          "summary": "One sentence technical summary."
        }
      `;

      const completion = await this.openai.chat.completions.create({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Complaint: "${complaintText}"` },
        ],
        model: 'deepseek-chat',
        response_format: { type: 'json_object' },
        temperature: 0.1, // Low temperature for consistent classification
      });

      const content = completion.choices[0].message.content;
      if (!content) throw new Error('Empty response from DeepSeek');

      return JSON.parse(content);
    } catch (error) {
      this.logger.error(`AI Classification Failed: ${error.message}`);
      // Return a safe fallback to prevent server crash
      return {
        department: 'Unclassified',
        sub_department: 'General',
        priority: 'Medium',
        sentiment_score: 0.5,
        summary: 'Auto-classification failed. Manual review required.',
      };
    }
  }
}

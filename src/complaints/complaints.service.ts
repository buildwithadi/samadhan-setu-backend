import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Complaint, ComplaintDocument } from './schemas/complaint.schema';
import { AiService } from '../ai/ai.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class ComplaintsService {
  private readonly logger = new Logger(ComplaintsService.name);

  constructor(
    @InjectModel(Complaint.name)
    private complaintModel: Model<ComplaintDocument>,
    private aiService: AiService,
  ) {}

  // Helper: Escape Regex special characters (like Python's re.escape)
  private escapeRegex(text: string): string {
    return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
  }

  // 1. Create Complaint
  async create(rawText: string, user: any) {
    this.logger.log(
      `Received complaint from User ${user.userId}: "${rawText}"`,
    );

    const aiResult = await this.aiService.classifyComplaint(rawText);

    const newComplaint = new this.complaintModel({
      raw_text: rawText,
      ai_classification: aiResult,
      citizen_id: user.userId,
      status: 'PENDING',
      location_district: user.district || 'Unmapped',
    });

    return newComplaint.save();
  }

  // 2. Smart Dashboard Filtering
  async findAll(user: any) {
    this.logger.log(`Fetching dashboard for role: ${user.role}`);

    if (user.role === UserRole.CITIZEN) {
      return this.complaintModel
        .find({ citizen_id: user.userId })
        .sort({ createdAt: -1 })
        .exec();
    }

    if (user.role === UserRole.ADMIN_CM) {
      return this.complaintModel
        .find()
        .sort({ 'ai_classification.priority': 1 })
        .populate('citizen_id', 'name')
        .exec();
    }

    if (user.role === UserRole.HEAD_DEPT) {
      return this.complaintModel
        .find({ 'ai_classification.department': user.department })
        .exec();
    }

    return [];
  }

  // 3. Update Status
  async updateStatus(id: string, status: string, remarks: string) {
    const updated = await this.complaintModel
      .findByIdAndUpdate(
        id,
        { status: status, resolution_remarks: remarks },
        { new: true },
      )
      .exec();

    if (!updated) {
      throw new NotFoundException(`Complaint #${id} not found`);
    }

    return updated;
  }

  // 4. Flexible Filter Logic (FIXED: With Regex Escaping)
  async findByDepartment(dept: string, subDept?: string) {
    if (!dept || dept.trim() === '') {
      return [];
    }

    // Escape special characters so "(" is treated as a literal "("
    const safeDept = this.escapeRegex(dept.trim());

    this.logger.log(`Filtering: Dept="${safeDept}"`);

    const query: any = {
      'ai_classification.department': { $regex: new RegExp(safeDept, 'i') },
    };

    if (subDept && subDept.trim() !== '') {
      const safeSub = this.escapeRegex(subDept.trim());
      query['ai_classification.sub_department'] = {
        $regex: new RegExp(safeSub, 'i'),
      };
    }

    return this.complaintModel
      .find(query)
      .populate('citizen_id', 'name')
      .exec();
  }
}

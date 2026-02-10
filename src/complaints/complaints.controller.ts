import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  Patch,
  Param,
  Query,
} from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('complaints')
export class ComplaintsController {
  constructor(private readonly complaintsService: ComplaintsService) {}

  // 1. Submit Complaint
  @UseGuards(AuthGuard('jwt'))
  @Post()
  async createComplaint(@Body('text') text: string, @Request() req) {
    return this.complaintsService.create(text, req.user);
  }

  // 2. Dashboard (Standard View)
  @UseGuards(AuthGuard('jwt'))
  @Get()
  async getAllComplaints(@Request() req) {
    return this.complaintsService.findAll(req.user);
  }

  // 3. Filter Endpoint
  // URL Examples:
  // A. /complaints/filter?dept=PWD (Returns ALL PWD complaints)
  // B. /complaints/filter?dept=PWD&sub=Roads (Returns only Roads)
  @UseGuards(AuthGuard('jwt'))
  @Get('filter')
  async getComplaintsByFilter(
    @Query('dept') dept: string,
    @Query('sub') sub?: string, // Optional parameter
  ) {
    return this.complaintsService.findByDepartment(dept, sub);
  }

  // 4. Update Status
  @UseGuards(AuthGuard('jwt'))
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('remarks') remarks: string,
  ) {
    return this.complaintsService.updateStatus(id, status, remarks);
  }
}

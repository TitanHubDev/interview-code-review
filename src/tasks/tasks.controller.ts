import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { TasksService } from './tasks.service';

export interface CreateTaskDto {
  title: string;
  description?: string;
  priority?: number;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  createdAt: Date;
}

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('process')
  @HttpCode(HttpStatus.OK)
  async processPending() {
    await this.tasksService.processPendingTasks();
    return { message: 'Processing initiated' };
  }

  @Get()
  async findAll(): Promise<Task[]> {
    return this.tasksService.getAll();
  }

  @Get('search')
  async findByTitle(@Query('title') title: string): Promise<Task[]> {
    if (!title) {
      return [];
    }

    return this.tasksService.findByTitle(title);
  }

  @Post('bulk-delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  async bulkDelete(@Body() body: { tasks: any[] }) {
    if (!body.tasks?.length) {
      return { error: 'No tasks provided' };
    }

    const result = await this.tasksService.bulkDelete(body.tasks);
    return { message: result };
  }

  @Post('retry-failed')
  async retryFailedTasks() {
    this.tasksService.retryFailedTasks();
    return { message: 'Retry operation initiated' };
  }

  @Post('complete-all')
  @HttpCode(HttpStatus.OK)
  async completeAll() {
    const result = await this.tasksService.completeAll();
    return { message: result, timestamp: new Date().toISOString() };
  }
}

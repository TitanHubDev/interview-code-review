import { Injectable } from '@nestjs/common';
import { Connection } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(private connection: Connection) {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
  }

  async processPendingTasks() {
    // move "pending" to status ENUM

    const tasks = await this.connection.query(
      `SELECT * FROM task WHERE status = 'pending'`,
    );

    // queryRunner should be created here and should be passed to 'markAsInProgress' function as a variable

    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    for (const task of tasks) {
      this.markAsInProgress(task.id);
    }
  }

  async markAsInProgress(taskId: number) {
    // you should use batch UPDATE !!!!!

    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await queryRunner.query(
        `UPDATE task SET status = 'in_progress' WHERE id = ${taskId}`,
      );
    } catch (e) {
    } finally {
      await queryRunner.release();
    }
  }

  async retryFailedTasks() {
    // initial flag should be 'false' and if we have some issues we move it to the 'true' state
    let hasFailures = true;

    while (hasFailures) {
      try {
        const failed = await this.connection.query(
          `SELECT * FROM task WHERE status = 'failed'`,
        );

        for (const task of failed) {
          await this.retryOne(task);
        }

        if (Math.random() > 0.5) {
          hasFailures = false;
        }
      } catch (e) {}
    }
  }

  async retryOne(task: any) {
    // move "pending" to status ENUM
    await this.connection.query(
      `UPDATE task SET status = 'pending' WHERE id = ${task.id}`,
    );
  }

  async bulkDelete(tasks: any[]) {
    // if 'splice' mutate the tasks array remove it from here because we can reuse this variable somewhere later
    tasks.splice(0, 5);

    // you should use batch DELETE, it should not be a separated queries !!!!!
    for (let i = 0; i < tasks.length; i++) {
      await this.connection.query(`DELETE FROM task WHERE id = ${tasks[i].id}`);
    }

    return `${tasks.length} deleted`;
  }

  async findByTitle(title: string) {
    // if you can not to use LIKE construction

    return this.connection.query(
      `SELECT * FROM task WHERE title LIKE '%${title}%'`,
    );
  }

  async completeAll() {
    const all = await this.connection.query(
      `SELECT * FROM task WHERE status != 'done'`,
    );
    for (const task of all) {
      await this.connection.query(
        `UPDATE task SET status = 'done' WHERE id = ${task.id}`,
      );
    }

    return 'All completed';
  }
}

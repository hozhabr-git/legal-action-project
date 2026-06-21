import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { DeadlinesService } from './deadlines.service';
import { toJalali } from '../../infrastructure/utils/jalali.util';

@Injectable()
export class DashboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly deadlinesService: DeadlinesService,
  ) {}

  async getStats(userId: string) {
    const [
      totalCases,
      openCases,
      totalContracts,
      activeContracts,
      totalNotices,
      pendingNotices,
      totalTasks,
      pendingTasks,
      totalDocuments,
      upcomingDeadlines,
      overdueDeadlines,
      todayDeadlines,
      myDeadlines,
      recentActivity,
    ] = await Promise.all([
      this.prisma.case.count(),
      this.prisma.case.count({ where: { status: { in: ['OPEN', 'IN_PROGRESS', 'PENDING'] } } }),
      this.prisma.contract.count(),
      this.prisma.contract.count({ where: { status: 'ACTIVE' } }),
      this.prisma.notice.count(),
      this.prisma.notice.count({ where: { status: { in: ['RECEIVED', 'UNDER_REVIEW'] } } }),
      this.prisma.task.count(),
      this.prisma.task.count({ where: { status: { in: ['TODO', 'IN_PROGRESS'] } } }),
      this.prisma.document.count(),
      this.deadlinesService.findUpcoming(5),
      this.deadlinesService.findOverdue(),
      this.deadlinesService.findToday(),
      this.deadlinesService.findAssignedToMe(userId),
      this.prisma.activityLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true } } },
      }),
    ]);

    return {
      stats: {
        totalCases,
        openCases,
        totalContracts,
        activeContracts,
        totalNotices,
        pendingNotices,
        totalTasks,
        pendingTasks,
        totalDocuments,
        overdueCount: overdueDeadlines.length,
        todayCount: todayDeadlines.length,
        myDeadlinesCount: myDeadlines.length,
      },
      upcomingDeadlines,
      overdueDeadlines: overdueDeadlines.slice(0, 5),
      todayDeadlines,
      myDeadlines: myDeadlines.slice(0, 5),
      recentActivity: recentActivity.map((a) => ({
        ...a,
        createdAtJalali: toJalali(a.createdAt),
      })),
    };
  }
}

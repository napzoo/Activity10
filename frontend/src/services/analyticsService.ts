/**
 * Analytics service
 */
import { apiClient } from './api';

export interface AnalyticsData {
  eventId: number;
  eventTitle: string;
  totalRegistrations: number;
  checkIns: number;
  revenue: number;
  attendanceRate: number;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export const analyticsService = {
  /**
   * Get analytics for a specific organizer
   */
  async getAnalytics(organizerId: number, dateRange?: DateRange): Promise<AnalyticsData[]> {
    const params: any = { organizerId };
    if (dateRange) {
      params.startDate = dateRange.startDate;
      params.endDate = dateRange.endDate;
    }
    return apiClient.get<AnalyticsData[]>('/analytics', params);
  },

  /**
   * Get analytics for all events (admin only)
   */
  async getAllAnalytics(dateRange?: DateRange): Promise<AnalyticsData[]> {
    const params = dateRange ? { ...dateRange } : undefined;
    return apiClient.get<AnalyticsData[]>('/analytics', params);
  },
};

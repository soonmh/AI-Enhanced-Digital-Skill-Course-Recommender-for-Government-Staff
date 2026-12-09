"use client";

import useSWR from "swr";
import { fetcher } from "@/lib/axios";
import api from "@/lib/axios";
import type { DashboardData, AssessmentStartData, AssessmentResultsData, User, CertificateVerification, BenchmarkData, JobRoleProfile, RoleGapData, PendingEndorsement, PendingCourseCompletion, EndorsementHistoryItem } from "@/types";

export function useDashboard() {
  const { data, error, isLoading, mutate } = useSWR<DashboardData>("/api/dashboard", fetcher);
  return { dashboard: data, isLoading, isError: error, refresh: mutate };
}

export function useBenchmark() {
  const { data, error, isLoading } = useSWR<BenchmarkData>("/api/dashboard/benchmark", fetcher);
  return { benchmark: data, isLoading, isError: error };
}

export function useAssessmentStart() {
  const { data, error, isLoading } = useSWR<AssessmentStartData>("/api/assessment/start", fetcher);
  return { data, isLoading, isError: error };
}

export function useJobRoleProfiles() {
  const { data, error, isLoading } = useSWR<JobRoleProfile[]>("/api/assessment/role-profiles", fetcher);
  return { roles: data ?? [], isLoading, isError: error };
}

export async function fetchRoleGap(roleProfileId: number): Promise<RoleGapData> {
  const res = await api.post("/api/assessment/role-gap", { role_profile_id: roleProfileId });
  return res.data;
}

export function useAssessmentResults() {
  const { data, error, isLoading } = useSWR<AssessmentResultsData>("/api/assessment/results", fetcher);
  return { data, isLoading, isError: error };
}

export function useUser() {
  const { data, error, isLoading } = useSWR<User>("/api/user", fetcher);
  return { user: data, isLoading, isError: error };
}

export async function submitAssessment(answers: Record<string, number>, assessmentId: number) {
  const result = await api.post("/api/assessment/submit", {
    assessment_id: assessmentId,
    answers,
  });
  return result.data;
}

export async function submitSectionRetest(sectionCode: string, answers: Record<string, number>) {
  const result = await api.post("/api/assessment/submit-section", {
    section_code: sectionCode,
    answers,
  });
  return result.data;
}

export async function saveAssessmentDraft(answers: Record<string, number>, currentSection: number) {
  const result = await api.post("/api/assessment/draft", { answers, current_section: currentSection });
  return result.data;
}

export async function loadAssessmentDraft() {
  const result = await api.get("/api/assessment/draft");
  return result.data;
}

export async function clearAssessmentDraft() {
  await api.delete("/api/assessment/draft");
}

export async function updateProfile(data: Record<string, string>) {
  const result = await api.put("/api/user/profile", data);
  return result.data;
}

export async function updatePassword(currentPassword: string, newPassword: string) {
  const result = await api.put("/api/user/password", {
    current_password: currentPassword,
    password: newPassword,
    password_confirmation: newPassword,
  });
  return result.data;
}

export async function updateLanguage(locale: string) {
  const result = await api.put("/api/user/language", { locale });
  return result.data;
}

export function useCourses() {
  const { data, error, isLoading, mutate } = useSWR("/api/courses", fetcher);
  return { courses: data, isLoading, isError: error, mutate };
}

export function useCourse(id: string) {
  const { data, error, isLoading, mutate } = useSWR(id ? `/api/courses/${id}` : null, fetcher);
  return { course: data, isLoading, isError: error, mutate };
}

export function useRecommendedCourses() {
  const { data, error, isLoading } = useSWR("/api/courses/recommended", fetcher);
  return {
    courses: data?.courses ?? data,
    hasAssessment: data?.has_assessment ?? false,
    pendingEndorsement: data?.pending_endorsement ?? false,
    weakSections: data?.weak_sections ?? [],
    recommendationMethod: data?.recommendation_method ?? "popularity",
    contentWeight: data?.content_weight ?? 1.0,
    collaborativeWeight: data?.collaborative_weight ?? 0.0,
    totalPeers: data?.total_peers ?? 0,
    isLoading,
    isError: error,
  };
}

export async function trackRecommendationInteraction(
  courseId: number,
  interactionType: "impression" | "click" | "enroll" | "complete",
  metadata?: Record<string, unknown>
) {
  await api.post("/api/courses/recommendations/track", {
    course_id: courseId,
    interaction_type: interactionType,
    source: "recommended",
    metadata,
  });
}

export async function createCourse(formData: Record<string, string>) {
  const result = await api.post("/api/courses", formData);
  return result.data;
}

export async function updateCourse(id: string, formData: Record<string, unknown>) {
  const result = await api.put(`/api/courses/${id}`, formData);
  return result.data;
}

export async function deleteCourse(id: string) {
  await api.delete(`/api/courses/${id}`);
}

export async function enrollCourse(id: string) {
  const result = await api.post(`/api/courses/${id}/enroll`);
  return result.data;
}

export async function rateCourse(id: string, rating: number) {
  const result = await api.post(`/api/courses/${id}/rate`, { rating });
  return result.data;
}

export async function updateCourseProgress(id: string, progress: number) {
  const result = await api.put(`/api/courses/${id}/progress`, { progress });
  return result.data;
}

export async function submitCourseCompletion(id: string, file: File) {
  const formData = new FormData();
  formData.append("proof", file);
  // Unset the instance's default application/json so the browser generates the
  // multipart/form-data boundary itself — otherwise the file is dropped server-side.
  const result = await api.post(`/api/courses/${id}/submit-completion`, formData, {
    headers: { "Content-Type": undefined },
  });
  return result.data;
}

export function useUsers(enabled = true) {
  const { data, error, isLoading, mutate } = useSWR(enabled ? "/api/admin/users" : null, fetcher);
  return { users: data, isLoading, isError: error, mutate };
}

export function useStaffAnalysis() {
  const { data, error, isLoading } = useSWR("/api/reports/staff-analysis", fetcher);
  return { data, isLoading, isError: error };
}

export function useMyTeam() {
  const { data, error, isLoading } = useSWR("/api/reports/my-team", fetcher);
  return { data, isLoading, isError: error };
}

export function usePendingEndorsements() {
  const { data, error, isLoading, mutate } = useSWR<{ pending: PendingEndorsement[] }>("/api/endorsements/pending", fetcher);
  return { pending: data?.pending ?? [], isLoading, isError: error, refresh: mutate };
}

export async function endorseAssessment(id: number, note?: string) {
  const result = await api.post(`/api/endorsements/${id}/endorse`, { note });
  return result.data;
}

export async function rejectAssessment(id: number, note: string) {
  const result = await api.post(`/api/endorsements/${id}/reject`, { note });
  return result.data;
}

export function usePendingCourseCompletions() {
  const { data, error, isLoading, mutate } = useSWR<{ pending: PendingCourseCompletion[] }>("/api/endorsements/course-completions/pending", fetcher);
  return { pending: data?.pending ?? [], isLoading, isError: error, refresh: mutate };
}

export async function endorseCourseCompletion(id: number, note?: string) {
  const result = await api.post(`/api/endorsements/course-completions/${id}/endorse`, { note });
  return result.data;
}

export async function rejectCourseCompletion(id: number, note: string) {
  const result = await api.post(`/api/endorsements/course-completions/${id}/reject`, { note });
  return result.data;
}

export function useEndorsementHistory() {
  const { data, error, isLoading } = useSWR<{ history: EndorsementHistoryItem[] }>("/api/endorsements/history", fetcher);
  return { history: data?.history ?? [], isLoading, isError: error };
}

export function useStaffReport(id: string) {
  const { data, error, isLoading } = useSWR(id ? `/api/reports/staff/${id}` : null, fetcher);
  return { data, isLoading, isError: error };
}

export function useTeamMemberReport(id: string) {
  const { data, error, isLoading } = useSWR(id ? `/api/reports/team-member/${id}` : null, fetcher);
  return { data, isLoading, isError: error };
}

export function useCourseProgress() {
  const { data, error, isLoading } = useSWR("/api/reports/course-progress", fetcher);
  return { data, isLoading, isError: error };
}

export async function updateUser(id: string, data: Record<string, string>) {
  const result = await api.put(`/api/admin/users/${id}`, data);
  return result.data;
}

export async function createUser(data: Record<string, string>) {
  const result = await api.post("/api/admin/users", data);
  return result.data;
}

export async function assignCoursesToUser(userId: string, courseIds: number[]) {
  const result = await api.post(`/api/admin/users/${userId}/assign-courses`, { course_ids: courseIds });
  return result.data;
}

export async function assignCourseToUsers(courseId: string, userIds: number[]) {
  const result = await api.post(`/api/admin/courses/${courseId}/assign-users`, { user_ids: userIds });
  return result.data;
}

export async function deleteUser(id: string) {
  await api.delete(`/api/admin/users/${id}`);
}

export async function unassignUsersFromCourse(courseId: string, userIds: number[]) {
  const result = await api.delete(`/api/admin/courses/${courseId}/unassign-users`, {
    data: { user_ids: userIds },
  });
  return result.data;
}

export function useAssignedCourses(userId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<number[]>(
    userId ? `/api/admin/users/${userId}/assigned-courses` : null,
    fetcher
  );
  return { assignedCourseIds: data ?? [], isLoading, isError: error, mutate };
}

export function useAssignedUsers(courseId: string | null) {
  const { data, error, isLoading, mutate } = useSWR<number[]>(
    courseId ? `/api/admin/courses/${courseId}/assigned-users` : null,
    fetcher
  );
  return { assignedUserIds: data ?? [], isLoading, isError: error, mutate };
}

export async function unassignCoursesFromUser(userId: string, courseIds: number[]) {
  const result = await api.delete(`/api/admin/users/${userId}/unassign-courses`, {
    data: { course_ids: courseIds },
  });
  return result.data;
}

export function useAiInsights() {
  const { data, error, isLoading } = useSWR("/api/ai/insights", fetcher);
  return { insights: data, isLoading, isError: error };
}

export function useDepartmentInsights() {
  const { data, error, isLoading } = useSWR("/api/ai/department-insights", fetcher);
  return { insights: data, isLoading, isError: error };
}

export function useLearningPath() {
  const { data, error, isLoading } = useSWR("/api/ai/learning-path", fetcher);
  return { data, isLoading, isError: error };
}

export function usePeerComparison() {
  const { data, error, isLoading } = useSWR("/api/ai/peer-comparison", fetcher);
  return { data, isLoading, isError: error };
}

export function useAssessmentReadiness() {
  const { data, error, isLoading } = useSWR("/api/ai/readiness", fetcher);
  return { data, isLoading, isError: error };
}

export function useActionPlan() {
  const { data, error, isLoading } = useSWR("/api/ai/action-plan", fetcher);
  return { data, isLoading, isError: error };
}

export function useDepartmentComparison() {
  const { data, error, isLoading } = useSWR("/api/reports/department-comparison", fetcher);
  return { data, isLoading, isError: error };
}

export function useNotifications() {
  const { data, error, isLoading, mutate } = useSWR("/api/notifications", fetcher);
  return { notifications: data, isLoading, isError: error, mutate };
}

export function useUnreadCount() {
  const { data, error, isLoading, mutate } = useSWR("/api/notifications/unread-count", fetcher, {
    refreshInterval: 30000,
  });
  return { count: data?.count ?? 0, isLoading, mutate };
}

export async function markNotificationRead(id: string) {
  await api.put(`/api/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  await api.put("/api/notifications/read-all");
}

export function useCertificateVerification(code: string | null) {
  const { data, error, isLoading } = useSWR<CertificateVerification>(
    code ? `/api/c/verify/${code}` : null,
    fetcher
  );
  return { verification: data, isLoading, isError: error };
}

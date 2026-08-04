import { useAuthStore } from '../store/useAuthStore';

export type UserRole = 'job_seeker' | 'recruiter' | 'admin';

export interface Permission {
  can: (action: string, resource?: string) => boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  isAdmin: () => boolean;
  isRecruiter: () => boolean;
  isJobSeeker: () => boolean;
  isRecruiterApproved: () => boolean;
  canManageJob: (jobOwnerId: string) => boolean;
  canViewApplication: (applicationOwnerId: string, companyId: string) => boolean;
  canUpdateApplicationStatus: (companyId: string) => boolean;
  canAccessAdminPanel: () => boolean;
  canManageUsers: () => boolean;
  canManagePlatform: () => boolean;
}

export function usePermissions(): Permission {
  const { user } = useAuthStore();

  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    if (Array.isArray(role)) {
      return role.includes(user.role as UserRole);
    }
    return user.role === role;
  };

  const isAdmin = () => hasRole('admin');
  const isRecruiter = () => hasRole('recruiter');
  const isJobSeeker = () => hasRole('job_seeker');
  const isRecruiterApproved = () => user?.role === 'recruiter' && user?.isRecruiterApproved;

  const canManageJob = (jobOwnerId: string): boolean => {
    if (!user) return false;
    // Admin can manage any job
    if (isAdmin()) return true;
    // Recruiters can only manage their own jobs
    if (isRecruiter()) return user._id === jobOwnerId;
    return false;
  };

  const canViewApplication = (applicationOwnerId: string, companyId: string): boolean => {
    if (!user) return false;
    // Admin can view any application
    if (isAdmin()) return true;
    // Job seekers can view their own applications
    if (isJobSeeker()) return user._id === applicationOwnerId;
    // Recruiters can view applications for their jobs
    if (isRecruiter()) return user._id === companyId;
    return false;
  };

  const canUpdateApplicationStatus = (companyId: string): boolean => {
    if (!user) return false;
    // Admin can update any application status
    if (isAdmin()) return true;
    // Recruiters can only update applications for their jobs
    if (isRecruiter()) return user._id === companyId;
    return false;
  };

  const canAccessAdminPanel = (): boolean => {
    return isAdmin();
  };

  const canManageUsers = (): boolean => {
    return isAdmin();
  };

  const canManagePlatform = (): boolean => {
    return isAdmin();
  };

  const can = (action: string, resource?: string): boolean => {
    // Define permission matrix
    const permissions: Record<string, (resource?: string) => boolean> = {
      // Job permissions
      'jobs.create': () => isRecruiter() || isAdmin(),
      'jobs.read': () => true, // Everyone can read jobs
      'jobs.update': (jobOwnerId) => canManageJob(jobOwnerId || ''),
      'jobs.delete': (jobOwnerId) => canManageJob(jobOwnerId || ''),
      'jobs.feature': () => isAdmin(),
      
      // Application permissions
      'applications.create': () => isJobSeeker(),
      'applications.read': (appId) => true, // Controlled per application
      'applications.update': (companyId) => canUpdateApplicationStatus(companyId || ''),
      'applications.delete': (applicantId) => isJobSeeker() && user?._id === applicantId,
      'applications.withdraw': (applicantId) => isJobSeeker() && user?._id === applicantId,
      
      // Interview permissions
      'interviews.create': () => isRecruiter() || isAdmin(),
      'interviews.read': () => true, // Controlled per interview
      'interviews.update': () => isRecruiter() || isAdmin(),
      'interviews.delete': () => isRecruiter() || isAdmin(),
      'interviews.feedback': () => isRecruiter() || isAdmin(),
      
      // User permissions
      'users.read': () => isAdmin(),
      'users.update': () => isAdmin(),
      'users.delete': () => isAdmin(),
      'users.approve': () => isAdmin(),
      
      // Admin permissions
      'admin.access': () => isAdmin(),
      'admin.stats': () => isAdmin(),
      'admin.manage': () => isAdmin(),
      
      // Profile permissions
      'profile.read': () => !!user,
      'profile.update': () => !!user,
      'profile.avatar': () => !!user,
      
      // Resume permissions
      'resume.create': () => !!user,
      'resume.read': () => !!user,
      'resume.update': () => !!user,
      'resume.delete': () => !!user,
      'resume.export': () => !!user,
    };

    const permissionCheck = permissions[action];
    if (!permissionCheck) {
      console.warn(`Unknown permission: ${action}`);
      return false;
    }

    return permissionCheck(resource);
  };

  return {
    can,
    hasRole,
    isAdmin,
    isRecruiter,
    isJobSeeker,
    isRecruiterApproved,
    canManageJob,
    canViewApplication,
    canUpdateApplicationStatus,
    canAccessAdminPanel,
    canManageUsers,
    canManagePlatform,
  };
}
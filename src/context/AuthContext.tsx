import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { authService } from '../services/authService';

export type UserRole = 'ADMIN' | 'MANAGER' | 'REQUESTER';

export interface UserPermissions {
    dashboard: boolean;
    assets: boolean;
    reports: boolean;
    projects: boolean;
    bsm: boolean;
    sap: boolean;
    settings: boolean;
}

export interface NotificationPreferences {
    inApp: boolean;
    email: boolean;
}

export interface UserProfile {
    id?: string;                 // Supabase Auth UUID
    employeeId: string;          // Visible ID
    fullName: string;
    department: string;
    designation: string;
    contactNumber: string;
    email?: string;
    role: UserRole;
    permissions: UserPermissions;
    notificationPreferences: NotificationPreferences;
    isFirstLogin: boolean;
    hrSyncEnabled: boolean;
    profileImage?: string;
    createdAt?: string;
    lastLogin?: string;
}

export interface Department {
    id: string;
    name: string;
    isActive: boolean;
}

interface AuthContextType {
    user: UserProfile | null;
    departments: Department[]; // Added back
    isLoading: boolean;

    // Authentication
    login: (employeeId: string, password: string, role?: UserRole) => Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }>;
    logout: () => void;
    register: (profile: Omit<UserProfile, 'createdAt' | 'lastLogin' | 'permissions'> & { password?: string }) => Promise<{ success: boolean; error?: string }>;

    // Profile Management - delegated to service or simplified in context
    updateProfile: (employeeId: string, updates: Partial<UserProfile>) => Promise<void>;

    // Legacy placeholders to avoid breaking UI immediately (can be implemented later)
    changePassword: (employeeId: string, oldPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;

    // User Management (Admin)
    createUser: (userData: any) => void;
    updateUser: (id: string, data: any) => void;
    deactivateUser: (id: string) => void;
    resetPassword: (id: string) => void;
    addDepartment: (dept: any) => void;
    updateDepartment: (id: string, dept: any) => void;
    deactivateDepartment: (id: string) => void;

    allUsers: UserProfile[]; // Added back
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Get permissions based on role
const getPermissionsByRole = (role: UserRole): UserPermissions => {
    switch (role) {
        case 'ADMIN':
            return {
                dashboard: true,
                assets: true,
                reports: true,
                projects: true,
                bsm: true,
                sap: true,
                settings: true,
            };
        case 'MANAGER': // GFM
            return {
                dashboard: true,
                assets: true,
                reports: true,
                projects: true,
                bsm: false,
                sap: false,
                settings: false,
            };
        case 'REQUESTER':
        default:
            return {
                dashboard: true,
                assets: false,
                reports: false,
                projects: false,
                bsm: false,
                sap: false,
                settings: false,
            };
    }
};

console.log("AuthContext file executing...");

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Initial Session Check & Subscription
    useEffect(() => {
        console.log("AuthContext: Initializing...");
        let mounted = true;

        // Safety timeout to ensure app unblocks
        const safetyTimeout = setTimeout(() => {
            if (mounted && isLoading) {
                console.warn("Auth initialization timed out, forcing load completion.");
                setIsLoading(false);
            }
        }, 3000); // 3 seconds max wait for initial auth


        // 2. Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log("Auth State Change:", event, session?.user?.email);
            if (!mounted) return;

            if (session?.user) {
                // Only load if not already loaded or user changed
                if (!user || user.id !== session.user.id) {
                    await loadUserProfile(session.user.id);
                }
            } else {
                console.log("No user in session, stopping loading.");
                setUser(null);
                setIsLoading(false);
            }
        });

        return () => {
            mounted = false;
            clearTimeout(safetyTimeout);
            subscription.unsubscribe();
        };
    }, []);

    const loadUserProfile = async (userId: string) => {
        console.log("Loading user profile for:", userId);
        try {
            // Safety timeout
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Profile load timeout')), 5000));
            const profilePromise = authService.getProfile(userId);

            const profileData = await Promise.race([profilePromise, timeoutPromise]) as any;

            if (profileData) {
                console.log("Profile loaded:", profileData);
                // Map DB snake_case to frontend camelCase
                const mappedUser: UserProfile = {
                    id: profileData.id,
                    employeeId: profileData.employee_id,
                    fullName: profileData.full_name,
                    email: profileData.email,
                    role: profileData.role as UserRole,
                    permissions: getPermissionsByRole(profileData.role as UserRole),
                    department: profileData.department,
                    designation: profileData.designation,
                    contactNumber: profileData.contact_number,
                    notificationPreferences: profileData.notification_preferences,
                    profileImage: profileData.profile_image,
                    isFirstLogin: false, // Logic needed?
                    hrSyncEnabled: false,
                    createdAt: profileData.created_at
                };
                setUser(mappedUser);
            } else {
                console.warn("User logged in but no profile found.");
            }
        } catch (error) {
            console.error("Error loading profile:", error);
        } finally {
            console.log("Finished loading profile, setting isLoading to false");
            setIsLoading(false);
        }
    };

    const login = async (employeeId: string, password: string, role?: UserRole): Promise<{ success: boolean; error?: string; isFirstLogin?: boolean }> => {
        // Map Employee ID to Email for Supabase Auth
        // Assumption: Users are registered with {employeeId}@gfm.com
        // In a real app, users would just input Email.
        const email = `${employeeId.toLowerCase().trim()}@gfm.com`;

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error("Supabase Login Error:", error.message);
            // Translate common errors
            if (error.message.includes("Invalid login credentials")) {
                return { success: false, error: "Invalid EMP Code or Password" };
            }
            return { success: false, error: error.message };
        }

        // If login successful, verify role match if requested
        if (data.session?.user) {
            // Profile load handles updating state via useEffect, or we can await it here if strictly sequential
            // We'll let the subscription handle it, but we might want to verify role *after* profile load.
            // For strict UI feedback, we can do a quick check:
            const profile = await authService.getProfile(data.session.user.id);
            if (profile && role && profile.role !== role) {
                await logout(); // Kick out
                return { success: false, error: `Access Denied: You are not authorized as ${role}` };
            }
        }

        return { success: true };
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    const register = async (profile: Omit<UserProfile, 'createdAt' | 'lastLogin' | 'permissions'> & { password?: string }): Promise<{ success: boolean; error?: string }> => {
        // 1. Sign Up with Supabase Auth
        const email = `${profile.employeeId.toLowerCase().trim()}@gfm.com`;

        // Use provided password or default
        const password = profile.password || 'password123';

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: profile.fullName,
                    role: profile.role
                }
            }
        });

        if (error) {
            return { success: false, error: error.message };
        }

        if (data.user) {
            // 2. Create Profile in DB
            try {
                // Remove password from profile object before saving to DB struct if needed, 
                // but createProfile takes Partial<UserProfile>, which doesn't have password.
                // We need to destructure carefully.
                const { password: _p, ...profileData } = profile;

                await authService.createProfile({
                    id: data.user.id,
                    ...profileData,
                    email
                });
                return { success: true };
            } catch (dbError: any) {
                return { success: false, error: dbError.message || "Failed to create profile" };
            }
        }

        return { success: false, error: "Registration failed unknown" };
    };

    const updateProfile = async (employeeId: string, updates: Partial<UserProfile>) => {
        if (!user || user.employeeId !== employeeId) return;

        try {
            await authService.updateProfile(user.id!, updates);
            setUser(prev => prev ? { ...prev, ...updates } : null);
            console.log("Profile updated successfully", employeeId);
        } catch (error) {
            console.error("Failed to update profile", error);
        }
    };

    const changePassword = async (employeeId: string, oldPassword: string, newPassword: string) => {
        // Supabase update password
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) return { success: false, error: error.message };
        return { success: true };
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            login,
            logout,
            register,
            updateProfile,
            changePassword,
            // Mock other functions to prevent crash until properly implemented
            // @ts-ignore
            createUser: (_d) => { },
            // @ts-ignore
            updateUser: (_id, _d) => { },
            // @ts-ignore
            deactivateUser: (_id) => { },
            // @ts-ignore
            resetPassword: (_id) => { },
            // @ts-ignore
            addDepartment: (_d) => { },
            // @ts-ignore
            updateDepartment: (_id, _d) => { },
            // @ts-ignore
            deactivateDepartment: (_id) => { },
            departments: [], // Mock departments for now or fetch
            allUsers: [], // Mock allUsers
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

import { supabase } from '../lib/supabase';
import { UserProfile } from '../context/AuthContext';

export const authService = {
    // Get profile by Auth User ID (UUID)
    async getProfile(userId: string) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            console.warn(`Profile not found for user ${userId}`, error);
            return null;
        }

        return data;
    },

    // Get profile by Employee ID (for checking duplicates or if needed)
    async getProfileByEmployeeId(employeeId: string) {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('employee_id', employeeId)
            .single();

        if (error) return null;
        return data;
    },

    // Create a new profile linked to the Auth User ID
    async createProfile(profile: Partial<UserProfile> & { id: string }) {
        // Map frontend CamelCase to DB snake_case
        const dbProfile = {
            id: profile.id, // The Auth User UUID
            employee_id: profile.employeeId,
            full_name: profile.fullName,
            email: profile.email || `${profile.employeeId.toLowerCase()}@gfm.com`,
            role: profile.role,
            department: profile.department || '', // Optional now
            designation: profile.designation,
            contact_number: profile.contactNumber || '', // Optional now
            notification_preferences: profile.notificationPreferences || { inApp: true, email: false },
            profile_image: profile.profileImage || null
        };

        const { data, error } = await supabase
            .from('profiles')
            .insert(dbProfile)
            .select()
            .single();

        if (error) {
            console.error("Failed to create profile", error);
            throw error;
        }

        return data;
    },

    async getCurrentSession() {
        return supabase.auth.getSession();
    },

    async uploadAvatar(userId: string, file: Blob): Promise<string | null> {
        const fileName = `${userId}/${Date.now()}.jpg`;
        const { data, error } = await supabase.storage
            .from('avatars')
            .upload(fileName, file, { upsert: true });

        if (error) {
            console.error('Error uploading avatar:', error);
            return null;
        }

        const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);

        return publicUrl;
    },

    async updateProfile(userId: string, updates: any) {
        // Convert backend snake_case if needed, but for now assuming direct mapping or careful usage
        // We should map frontend keys to snake_case for DB
        const dbUpdates: any = {};
        if (updates.fullName) dbUpdates.full_name = updates.fullName;
        if (updates.department) dbUpdates.department = updates.department;
        if (updates.designation) dbUpdates.designation = updates.designation;
        if (updates.contactNumber) dbUpdates.contact_number = updates.contactNumber;
        if (updates.notificationPreferences) dbUpdates.notification_preferences = updates.notificationPreferences;
        if (updates.profileImage) dbUpdates.profile_image = updates.profileImage;
        if (updates.role) dbUpdates.role = updates.role;


        const { error } = await supabase
            .from('profiles')
            .update(dbUpdates)
            .eq('id', userId);

        if (error) {
            console.error('Error updating profile:', error);
            throw error;
        }
    }
};

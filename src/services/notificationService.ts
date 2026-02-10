import { supabase } from '../lib/supabase';

export interface Notification {
    id: string;
    user_id: string;
    job_id?: string;
    title: string;
    message: string;
    type: 'acknowledgement' | 'status_update' | 'system';
    is_read: boolean;
    created_at: string;
}

export const notificationService = {
    async getNotifications(userId: string) {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data as Notification[];
    },

    async markAsRead(notificationId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', notificationId);

        if (error) throw error;
    },

    async markAllAsRead(userId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) throw error;
    },

    async createNotification(notification: Omit<Notification, 'id' | 'created_at' | 'is_read'>) {
        const { error } = await supabase
            .from('notifications')
            .insert(notification);

        if (error) throw error;
    },

    async getUnreadCount(userId: string) {
        const { count, error } = await supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) throw error;
        return count || 0;
    },

    subscribeToNotifications(userId: string, onUpdate: () => void) {
        return supabase
            .channel(`notifications-${userId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${userId}`
                },
                () => {
                    onUpdate();
                }
            )
            .subscribe();
    }
};

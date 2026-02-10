import { supabase } from '../lib/supabase';

export const assetService = {
    // Fetch all assets
    async fetchAssets() {
        const { data, error } = await supabase
            .from('assets')
            .select(`
        *,
        assigned_technician:assigned_technician_id (
            id, full_name
        )
      `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching assets:', error);
            throw error;
        }

        return data.map((asset: any) => ({
            id: asset.asset_code, // Map asset_code to ID for UI if used as display ID
            uuid: asset.id, // Keep real UUID
            name: asset.name,
            category: asset.category,
            location: asset.location,
            condition: asset.condition,
            lastService: asset.last_service_date, // Format date if needed
            nextServiceDue: asset.next_service_due,
            assignedTechnician: asset.assigned_technician?.full_name || 'Unassigned'
        }));
    },

    async createAsset(asset: any) {
        const { data, error } = await supabase
            .from('assets')
            .insert(asset)
            .select();

        if (error) throw error;
        return data;
    }
};

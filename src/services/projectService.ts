import { supabase } from '../lib/supabase';

export interface Project {
    id: string;
    name: string;
    description: string;
    startDate: string;
    endDate?: string;
    status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed' | 'Cancelled';
    budget?: number;
    managerId?: string;
    createdAt: string;
}

export const projectService = {
    async fetchProjects(): Promise<Project[]> {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }

        return data.map((p: any) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            startDate: p.start_date,
            endDate: p.end_date,
            status: p.status,
            budget: p.budget,
            managerId: p.manager_id,
            createdAt: p.created_at
        }));
    },

    async createProject(project: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
        const { data, error } = await supabase
            .from('projects')
            .insert({
                name: project.name,
                description: project.description,
                start_date: project.startDate,
                end_date: project.endDate,
                status: project.status,
                budget: project.budget,
                manager_id: project.managerId
            })
            .select()
            .single();

        if (error) {
            console.error('Error creating project:', error);
            throw error;
        }

        return {
            id: data.id,
            name: data.name,
            description: data.description,
            startDate: data.start_date,
            endDate: data.end_date,
            status: data.status,
            budget: data.budget,
            managerId: data.manager_id,
            createdAt: data.created_at
        };
    }
};

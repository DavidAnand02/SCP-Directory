import { supabase } from '../lib/supabase';
import { SCPEntry } from '../types';

export const scpService = {
  async getAllEntries(): Promise<SCPEntry[]> {
    if (!supabase) return [];
    const { data, error } = await supabase
      .from('scp_entries')
      .select('*')
      .order('scp_designation', { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getEntryByDesignation(designation: string): Promise<SCPEntry | null> {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('scp_entries')
      .select('*')
      .eq('scp_designation', designation)
      .single();

    if (error) return null;
    return data;
  },

  async upsertEntry(entry: Partial<SCPEntry>) {
    if (!supabase) throw new Error('Supabase not initialized');
    const { data, error } = await supabase
      .from('scp_entries')
      .upsert({
        ...entry,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'scp_designation' })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteEntry(id: string) {
    if (!supabase) throw new Error('Supabase not initialized');
    const { error } = await supabase
      .from('scp_entries')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async uploadFile(file: File, bucket: 'scp-images' | 'scp-audio') {
    if (!supabase) throw new Error('Supabase not initialized');

    // Security Validation: File Size (Max 50MB)
    const MAX_SIZE = 50 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new Error('Security Violation: File size exceeds 50MB limit.');
    }

    // Security Validation: MIME Type
    const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    const ALLOWED_AUDIO_TYPES = [
      'audio/mpeg', 
      'audio/mp3', 
      'audio/wav', 
      'audio/x-wav', 
      'audio/ogg', 
      'audio/webm', 
      'audio/aac',
      'audio/x-m4a',
      'audio/mp4'
    ];
    
    if (bucket === 'scp-images' && !ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error(`Security Violation: Invalid image format (${file.type}).`);
    }
    if (bucket === 'scp-audio' && !ALLOWED_AUDIO_TYPES.includes(file.type)) {
      throw new Error(`Security Violation: Invalid audio format (${file.type}).`);
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (uploadError) throw new Error('Storage Error: Failed to upload file.');

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return data.publicUrl;
  },

  async deleteFile(url: string, bucket: 'scp-images' | 'scp-audio') {
    if (!supabase || !url) return;
    try {
      // Extract file name from URL, handling potential query parameters
      // URL format: https://.../storage/v1/object/public/bucket-name/filename.ext?t=...
      const urlWithoutQuery = url.split('?')[0];
      const parts = urlWithoutQuery.split('/');
      const fileName = parts[parts.length - 1];
      
      if (!fileName) {
        console.error('Storage Error: Could not extract filename from URL:', url);
        return;
      }

      console.log(`Attempting to delete file: ${fileName} from bucket: ${bucket}`);

      const { error } = await supabase.storage
        .from(bucket)
        .remove([fileName]);

      if (error) {
        console.error(`Storage Error: Failed to delete file from ${bucket}:`, error);
        // This often happens if DELETE policies are missing in Supabase Storage
        if (error.message?.includes('policies')) {
          console.warn('Action Required: Please ensure you have a DELETE policy for authenticated users on the storage.objects table.');
        }
      } else {
        console.log(`Successfully deleted ${fileName} from ${bucket}`);
      }
    } catch (err) {
      console.error('Error in deleteFile:', err);
    }
  }
};

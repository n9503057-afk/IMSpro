
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hnjflwbyunujrhmrsngc.supabase.co';
const supabaseAnonKey = 'sb_publishable_H5HUy9-lizI9u3K5FtvJsw_JPGmMuV_';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

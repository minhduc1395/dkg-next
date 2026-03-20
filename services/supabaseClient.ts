
import { createClient } from '@supabase/supabase-js';

// Sử dụng trực tiếp giá trị cấu hình để đảm bảo hoạt động ổn định
// Đây là Public Anon Key nên an toàn khi đặt ở client-side
const SUPABASE_URL = "https://yqgbreyisfmnrskmdggf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxZ2JyZXlpc2ZtbnJza21kZ2dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3MzEzNzcsImV4cCI6MjA4NjMwNzM3N30.ok-PbfTfiK20mu_56h61mNi1F1UyPreXNShNZV_VpKE";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

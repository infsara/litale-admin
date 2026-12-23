import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://krwmffxmmgmqtdmnbwjq.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtyd21mZnhtbWdtcXRkbW5id2pxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5NzQyOTg0OCwiZXhwIjoyMTEzMDA1ODQ4fQ.cM10erHrFgok7UFOoKjLdoRHMEUanfVvoDdmgFdvZOE',
  { auth: { persistSession: false } }
)

const { data, error } = await supabase.auth.admin.updateUserById(
  'aecbacec-d8d4-4847-8330-b05366eb3fed',
  { password: '0987654321SA' }
)

if (error) {
  console.error('❌ Erreur:', error.message)
} else {
  console.log('✅ Mot de passe changé pour:', data.email)
}
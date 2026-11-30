import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"


const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {

    const { oldEmail, newEmail } = await req.json()

    if (!oldEmail || !newEmail) {
      throw new Error("oldEmail dan newEmail wajib diisi!")
    }



    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )


    const { data: { users }, error: fetchError } = await supabaseAdmin.auth.admin.listUsers()

    if (fetchError) throw fetchError

    const userToUpdate = users.find((u) => u.email === oldEmail)

    if (!userToUpdate) {
      throw new Error(`User dengan email ${oldEmail} tidak ditemukan di sistem Autentikasi.`)
    }


    const { data: updatedUser, error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userToUpdate.id,
      { email: newEmail }
    )

    if (updateError) throw updateError


    return new Response(
      JSON.stringify({ message: "Email berhasil diupdate!", user: updatedUser }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {

    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    )
  }
})
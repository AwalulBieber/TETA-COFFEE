import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return reply({ error: "Login diperlukan." }, 401);

  const authClient = createClient(url, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return reply({ error: "Sesi login tidak valid." }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: owner, error: roleError } = await admin.from("teta_staff").select("role").eq("user_id", authData.user.id).maybeSingle();
  if (roleError || owner?.role !== "owner") return reply({ error: "Hanya Owner yang boleh mengelola akun Barista." }, 403);

  try {
    const body = await req.json();
    const action = body.action;
    if (action === "list") {
      const { data: staffRows, error: staffError } = await admin.from("teta_staff").select("user_id, role, created_at").eq("role", "barista").order("created_at", { ascending: false });
      if (staffError) throw staffError;
      const { data: usersData, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const byId = new Map(usersData.users.map((u) => [u.id, u]));
      return reply({ staff: (staffRows || []).map((s) => { const u = byId.get(s.user_id); return { id: s.user_id, role: s.role, created_at: s.created_at, email: u?.email || "", name: u?.user_metadata?.display_name || "Barista", active: !u?.banned_until || new Date(u.banned_until).getTime() <= Date.now() }; }) });
    }
    if (action === "create") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!name || !email || password.length < 8) return reply({ error: "Nama, email, dan password minimal 8 karakter wajib diisi." }, 400);
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { display_name: name } });
      if (error) throw error;
      const { error: insertError } = await admin.from("teta_staff").insert({ user_id: data.user.id, role: "barista" });
      if (insertError) { await admin.auth.admin.deleteUser(data.user.id); throw insertError; }
      return reply({ success: true, user_id: data.user.id });
    }
    if (action === "update") {
      const id = String(body.user_id || "");
      const { data: target } = await admin.from("teta_staff").select("role").eq("user_id", id).maybeSingle();
      if (target?.role !== "barista") return reply({ error: "Akun Barista tidak ditemukan." }, 404);
      const updates: Record<string, unknown> = { user_metadata: { display_name: String(body.name || "").trim() } };
      if (body.email) updates.email = String(body.email).trim().toLowerCase();
      if (body.password) { if (String(body.password).length < 8) return reply({ error: "Password minimal 8 karakter." }, 400); updates.password = String(body.password); }
      const { error } = await admin.auth.admin.updateUserById(id, updates);
      if (error) throw error;
      return reply({ success: true });
    }
    if (action === "status") {
      const id = String(body.user_id || "");
      const { data: target } = await admin.from("teta_staff").select("role").eq("user_id", id).maybeSingle();
      if (target?.role !== "barista") return reply({ error: "Akun Barista tidak ditemukan." }, 404);
      const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: body.active ? "none" : "876000h" });
      if (error) throw error;
      return reply({ success: true });
    }
    return reply({ error: "Aksi tidak dikenal." }, 400);
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : "Terjadi kesalahan server." }, 400);
  }
});

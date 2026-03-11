import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface UploadFilePayload {
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";

    const authClient = createClient(supabaseUrl, publishableKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 401,
      });
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { files, projectId } = (await req.json()) as { files: UploadFilePayload[]; projectId: string };

    if (!Array.isArray(files) || files.length === 0) {
      return new Response(JSON.stringify({ error: "Nessun file ricevuto" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    const { data: project, error: projectError } = await admin
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("user_id", user.id)
      .single();

    if (projectError || !project) {
      return new Response(JSON.stringify({ error: "Project not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 404,
      });
    }

    const sessions = [];

    for (const file of files) {
      const safeName = file.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
      const extension = safeName.includes(".") ? safeName.split(".").pop() : "bin";
      const assetId = crypto.randomUUID();
      const originalPath = `${user.id}/${projectId}/${assetId}.${extension}`;

      const { data: signedData, error: signedError } = await admin.storage.from("originals").createSignedUploadUrl(originalPath);
      if (signedError || !signedData) throw signedError ?? new Error("Signed upload non disponibile");

      const { error: assetError } = await admin.from("assets").insert({
        id: assetId,
        filename: file.filename,
        metadata: { ingest: "signed-upload" },
        mime_type: file.mimeType,
        original_path: originalPath,
        project_id: projectId,
        size_bytes: file.sizeBytes,
        status: "uploading",
        user_id: user.id,
      });
      if (assetError) throw assetError;

      const { data: sessionData, error: sessionError } = await admin
        .from("upload_sessions")
        .insert({
          asset_id: assetId,
          bucket_name: "originals",
          filename: file.filename,
          mime_type: file.mimeType,
          project_id: projectId,
          size_bytes: file.sizeBytes,
          status: "pending",
          storage_path: originalPath,
          user_id: user.id,
          upload_token: signedData.token,
        })
        .select("id")
        .single();

      if (sessionError || !sessionData) throw sessionError ?? new Error("Sessione upload non creata");

      sessions.push({
        assetId,
        bucketName: "originals",
        filename: file.filename,
        path: originalPath,
        sessionId: sessionData.id,
        token: signedData.token,
      });
    }

    return new Response(JSON.stringify({ sessions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unexpected error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

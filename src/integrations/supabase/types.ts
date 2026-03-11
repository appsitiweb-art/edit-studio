export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      assets: {
        Row: {
          created_at: string
          duration_ms: number | null
          filename: string
          fps: number | null
          height: number | null
          id: string
          metadata: Json
          mime_type: string
          original_path: string
          project_id: string
          proxy_path: string | null
          size_bytes: number | null
          status: Database["public"]["Enums"]["asset_status"]
          thumb_path: string | null
          updated_at: string
          user_id: string
          width: number | null
        }
        Insert: {
          created_at?: string
          duration_ms?: number | null
          filename: string
          fps?: number | null
          height?: number | null
          id?: string
          metadata?: Json
          mime_type: string
          original_path: string
          project_id: string
          proxy_path?: string | null
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["asset_status"]
          thumb_path?: string | null
          updated_at?: string
          user_id?: string
          width?: number | null
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          filename?: string
          fps?: number | null
          height?: number | null
          id?: string
          metadata?: Json
          mime_type?: string
          original_path?: string
          project_id?: string
          proxy_path?: string | null
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["asset_status"]
          thumb_path?: string | null
          updated_at?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          asset_id: string | null
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          input_json: Json
          output_path: string | null
          progress: number
          project_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["job_status"]
          type: Database["public"]["Enums"]["job_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          asset_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_json?: Json
          output_path?: string | null
          progress?: number
          project_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          type: Database["public"]["Enums"]["job_type"]
          updated_at?: string
          user_id?: string
        }
        Update: {
          asset_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_json?: Json
          output_path?: string | null
          progress?: number
          project_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          type?: Database["public"]["Enums"]["job_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "jobs_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          asset_order: Json
          cover_thumb_path: string | null
          created_at: string
          id: string
          name: string
          timeline_json: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          asset_order?: Json
          cover_thumb_path?: string | null
          created_at?: string
          id?: string
          name: string
          timeline_json?: Json
          updated_at?: string
          user_id?: string
        }
        Update: {
          asset_order?: Json
          cover_thumb_path?: string | null
          created_at?: string
          id?: string
          name?: string
          timeline_json?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      upload_sessions: {
        Row: {
          asset_id: string | null
          bucket_name: string
          completed_at: string | null
          created_at: string
          expires_at: string
          filename: string
          id: string
          mime_type: string
          project_id: string
          size_bytes: number | null
          status: Database["public"]["Enums"]["upload_session_status"]
          storage_path: string
          updated_at: string
          upload_token: string
          user_id: string
        }
        Insert: {
          asset_id?: string | null
          bucket_name?: string
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          filename: string
          id?: string
          mime_type: string
          project_id: string
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["upload_session_status"]
          storage_path: string
          updated_at?: string
          upload_token?: string
          user_id?: string
        }
        Update: {
          asset_id?: string | null
          bucket_name?: string
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          filename?: string
          id?: string
          mime_type?: string
          project_id?: string
          size_bytes?: number | null
          status?: Database["public"]["Enums"]["upload_session_status"]
          storage_path?: string
          updated_at?: string
          upload_token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "upload_sessions_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "upload_sessions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      duplicate_project: {
        Args: { duplicated_name?: string; source_project_id: string }
        Returns: string
      }
      user_owns_asset: { Args: { asset_uuid: string }; Returns: boolean }
      user_owns_job: { Args: { job_uuid: string }; Returns: boolean }
      user_owns_project: { Args: { project_uuid: string }; Returns: boolean }
      user_owns_upload_session: {
        Args: { session_uuid: string }
        Returns: boolean
      }
    }
    Enums: {
      asset_status: "uploading" | "processing" | "ready" | "failed"
      job_status: "queued" | "running" | "done" | "failed"
      job_type: "proxy" | "render"
      upload_session_status: "pending" | "uploaded" | "finalized" | "failed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      asset_status: ["uploading", "processing", "ready", "failed"],
      job_status: ["queued", "running", "done", "failed"],
      job_type: ["proxy", "render"],
      upload_session_status: ["pending", "uploaded", "finalized", "failed"],
    },
  },
} as const

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      cms_audit: {
        Row: {
          action: string;
          actor: string;
          created_at: string;
          detail: string;
          field: string;
          id: string;
          page_slug: string;
          user_id: string | null;
        };
        Insert: {
          action: string;
          actor?: string;
          created_at?: string;
          detail?: string;
          field?: string;
          id?: string;
          page_slug?: string;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          actor?: string;
          created_at?: string;
          detail?: string;
          field?: string;
          id?: string;
          page_slug?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      cms_blocks: {
        Row: {
          archived: boolean;
          field: string;
          hidden: boolean;
          id: string;
          page_slug: string;
          proposal_note: string;
          proposal_state: string;
          proposed_at: string | null;
          proposed_by: string | null;
          proposed_en: string | null;
          proposed_fr: string | null;
          section: string;
          sort: number;
          updated_at: string;
          updated_by: string | null;
          value_en: string;
          value_fr: string;
        };
        Insert: {
          archived?: boolean;
          field: string;
          hidden?: boolean;
          id?: string;
          page_slug: string;
          proposal_note?: string;
          proposal_state?: string;
          proposed_at?: string | null;
          proposed_by?: string | null;
          proposed_en?: string | null;
          proposed_fr?: string | null;
          section: string;
          sort?: number;
          updated_at?: string;
          updated_by?: string | null;
          value_en?: string;
          value_fr?: string;
        };
        Update: {
          archived?: boolean;
          field?: string;
          hidden?: boolean;
          id?: string;
          page_slug?: string;
          proposal_note?: string;
          proposal_state?: string;
          proposed_at?: string | null;
          proposed_by?: string | null;
          proposed_en?: string | null;
          proposed_fr?: string | null;
          section?: string;
          sort?: number;
          updated_at?: string;
          updated_by?: string | null;
          value_en?: string;
          value_fr?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cms_blocks_page_slug_fkey";
            columns: ["page_slug"];
            isOneToOne: false;
            referencedRelation: "cms_pages";
            referencedColumns: ["slug"];
          },
        ];
      };
      cms_pages: {
        Row: {
          archived: boolean;
          created_at: string;
          last_approved_at: string | null;
          protected: boolean;
          published: boolean;
          slug: string;
          template: string;
          title: string;
        };
        Insert: {
          archived?: boolean;
          created_at?: string;
          last_approved_at?: string | null;
          protected?: boolean;
          published?: boolean;
          slug: string;
          template?: string;
          title: string;
        };
        Update: {
          archived?: boolean;
          created_at?: string;
          last_approved_at?: string | null;
          protected?: boolean;
          published?: boolean;
          slug?: string;
          template?: string;
          title?: string;
        };
        Relationships: [];
      };
      cms_user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["cms_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["cms_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["cms_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      cms_users: {
        Row: {
          active: boolean;
          created_at: string;
          email: string;
          last_seen: string | null;
          name: string;
          user_id: string;
        };
        Insert: {
          active?: boolean;
          created_at?: string;
          email: string;
          last_seen?: string | null;
          name?: string;
          user_id: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          email?: string;
          last_seen?: string | null;
          name?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      demo_inquiries: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          institution: string;
          interest: string;
          message: string;
          name: string;
          request_hash: string;
          role: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id: string;
          institution: string;
          interest: string;
          message?: string;
          name: string;
          request_hash: string;
          role?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          institution?: string;
          interest?: string;
          message?: string;
          name?: string;
          request_hash?: string;
          role?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      cms_published_content: {
        Args: never;
        Returns: {
          field: string;
          page_slug: string;
          section: string;
          value_en: string;
          value_fr: string;
        }[];
      };
      has_cms_role: {
        Args: {
          _role: Database["public"]["Enums"]["cms_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      save_demo_inquiry: {
        Args: {
          p_email: string;
          p_hash: string;
          p_id: string;
          p_institution: string;
          p_interest: string;
          p_message: string;
          p_name: string;
          p_role: string;
        };
        Returns: string;
      };
    };
    Enums: {
      cms_role: "admin" | "approver" | "editor";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      cms_role: ["admin", "approver", "editor"],
    },
  },
} as const;

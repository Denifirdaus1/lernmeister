/**
 * Auto-generated Supabase database types.
 * Source: project fxlvnfxigifpnuhkqjje (lernmeister).
 *
 * To regenerate after schema changes:
 *   - Via MCP: ask Cascade to call mcp5_generate_typescript_types
 *   - Via CLI: npx supabase gen types typescript --linked > src/lib/supabase/types.ts
 *
 * Do NOT edit by hand.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
  public: {
    Tables: {
      flashcard_reviews: {
        Row: {
          ef_after: number;
          ef_before: number;
          flashcard_id: string;
          id: string;
          interval_after: number;
          interval_before: number;
          rating: number;
          reviewed_at: string;
          user_id: string;
        };
        Insert: {
          ef_after: number;
          ef_before: number;
          flashcard_id: string;
          id?: string;
          interval_after: number;
          interval_before: number;
          rating: number;
          reviewed_at?: string;
          user_id: string;
        };
        Update: {
          ef_after?: number;
          ef_before?: number;
          flashcard_id?: string;
          id?: string;
          interval_after?: number;
          interval_before?: number;
          rating?: number;
          reviewed_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'flashcard_reviews_flashcard_id_fkey';
            columns: ['flashcard_id'];
            isOneToOne: false;
            referencedRelation: 'flashcards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'flashcard_reviews_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      flashcards: {
        Row: {
          created_at: string;
          due_date: string;
          ef: number;
          id: string;
          interval_days: number;
          is_manually_added: boolean;
          knowledge_item_id: string;
          last_reviewed_at: string | null;
          repetitions: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          due_date?: string;
          ef?: number;
          id?: string;
          interval_days?: number;
          is_manually_added?: boolean;
          knowledge_item_id: string;
          last_reviewed_at?: string | null;
          repetitions?: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          due_date?: string;
          ef?: number;
          id?: string;
          interval_days?: number;
          is_manually_added?: boolean;
          knowledge_item_id?: string;
          last_reviewed_at?: string | null;
          repetitions?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'flashcards_knowledge_item_id_fkey';
            columns: ['knowledge_item_id'];
            isOneToOne: false;
            referencedRelation: 'knowledge_items';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'flashcards_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      folders: {
        Row: {
          created_at: string;
          detected_language: string | null;
          detected_topic: string | null;
          difficulty: string;
          id: string;
          name: string;
          question_types: Json;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          detected_language?: string | null;
          detected_topic?: string | null;
          difficulty?: string;
          id?: string;
          name: string;
          question_types?: Json;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          detected_language?: string | null;
          detected_topic?: string | null;
          difficulty?: string;
          id?: string;
          name?: string;
          question_types?: Json;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'folders_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      knowledge_items: {
        Row: {
          content: Json;
          created_at: string;
          folder_id: string;
          id: string;
          item_type: string;
          source_page_hint: string | null;
          target_language: string;
          times_correct: number;
          times_seen: number;
          user_id: string;
        };
        Insert: {
          content: Json;
          created_at?: string;
          folder_id: string;
          id?: string;
          item_type: string;
          source_page_hint?: string | null;
          target_language: string;
          times_correct?: number;
          times_seen?: number;
          user_id: string;
        };
        Update: {
          content?: Json;
          created_at?: string;
          folder_id?: string;
          id?: string;
          item_type?: string;
          source_page_hint?: string | null;
          target_language?: string;
          times_correct?: number;
          times_seen?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'knowledge_items_folder_id_fkey';
            columns: ['folder_id'];
            isOneToOne: false;
            referencedRelation: 'folders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'knowledge_items_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      review_sessions: {
        Row: {
          duration_seconds: number | null;
          ended_at: string | null;
          folder_ids: string[];
          id: string;
          questions_correct: number;
          questions_total: number;
          scheduled_duration_min: number;
          score: number;
          started_at: string;
          status: string;
          user_id: string;
        };
        Insert: {
          duration_seconds?: number | null;
          ended_at?: string | null;
          folder_ids: string[];
          id?: string;
          questions_correct?: number;
          questions_total?: number;
          scheduled_duration_min?: number;
          score?: number;
          started_at?: string;
          status?: string;
          user_id: string;
        };
        Update: {
          duration_seconds?: number | null;
          ended_at?: string | null;
          folder_ids?: string[];
          id?: string;
          questions_correct?: number;
          questions_total?: number;
          scheduled_duration_min?: number;
          score?: number;
          started_at?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'review_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      session_questions: {
        Row: {
          ai_explanation: string | null;
          correct_answer: string;
          created_at: string;
          id: string;
          is_correct: boolean | null;
          knowledge_item_id: string | null;
          question_prompt: string;
          question_type: string;
          session_id: string;
          time_taken_ms: number | null;
          user_answer: string | null;
          user_id: string;
        };
        Insert: {
          ai_explanation?: string | null;
          correct_answer: string;
          created_at?: string;
          id?: string;
          is_correct?: boolean | null;
          knowledge_item_id?: string | null;
          question_prompt: string;
          question_type: string;
          session_id: string;
          time_taken_ms?: number | null;
          user_answer?: string | null;
          user_id: string;
        };
        Update: {
          ai_explanation?: string | null;
          correct_answer?: string;
          created_at?: string;
          id?: string;
          is_correct?: boolean | null;
          knowledge_item_id?: string | null;
          question_prompt?: string;
          question_type?: string;
          session_id?: string;
          time_taken_ms?: number | null;
          user_answer?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'session_questions_knowledge_item_id_fkey';
            columns: ['knowledge_item_id'];
            isOneToOne: false;
            referencedRelation: 'knowledge_items';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'session_questions_session_id_fkey';
            columns: ['session_id'];
            isOneToOne: false;
            referencedRelation: 'review_sessions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'session_questions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      upload_jobs: {
        Row: {
          completed_at: string | null;
          created_at: string;
          error_message: string | null;
          file_name: string;
          file_size_bytes: number | null;
          folder_id: string;
          id: string;
          items_extracted: number | null;
          started_at: string | null;
          status: string;
          storage_path: string | null;
          user_id: string;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          error_message?: string | null;
          file_name: string;
          file_size_bytes?: number | null;
          folder_id: string;
          id?: string;
          items_extracted?: number | null;
          started_at?: string | null;
          status?: string;
          storage_path?: string | null;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          error_message?: string | null;
          file_name?: string;
          file_size_bytes?: number | null;
          folder_id?: string;
          id?: string;
          items_extracted?: number | null;
          started_at?: string | null;
          status?: string;
          storage_path?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'upload_jobs_folder_id_fkey';
            columns: ['folder_id'];
            isOneToOne: false;
            referencedRelation: 'folders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'upload_jobs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      users: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          display_name: string | null;
          email: string;
          id: string;
          native_language: string;
          session_duration_min: number;
          streak_current: number;
          streak_last_date: string | null;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email: string;
          id: string;
          native_language?: string;
          session_duration_min?: number;
          streak_current?: number;
          streak_last_date?: string | null;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          display_name?: string | null;
          email?: string;
          id?: string;
          native_language?: string;
          session_duration_min?: number;
          streak_current?: number;
          streak_last_date?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      cleanup_stale_uploads: { Args: never; Returns: number };
      update_streak: { Args: never; Returns: undefined };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;

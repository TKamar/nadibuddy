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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      expense_participants: {
        Row: {
          expense_id: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          expense_id: string
          member_id: string
        }
        Update: {
          expense_id?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_participants_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_participants_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount_agorot: number
          created_at: string
          created_by: string
          id: string
          payer_id: string
          split_mode: Database["public"]["Enums"]["split_mode"]
          title: string
        }
        ComputedFields: never
        Insert: {
          amount_agorot: number
          created_at?: string
          created_by: string
          id: string
          payer_id: string
          split_mode?: Database["public"]["Enums"]["split_mode"]
          title: string
        }
        Update: {
          amount_agorot?: number
          created_at?: string
          created_by?: string
          id?: string
          payer_id?: string
          split_mode?: Database["public"]["Enums"]["split_mode"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_payer_id_fkey"
            columns: ["payer_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      gear_items: {
        Row: {
          added_by: string | null
          category: string
          created_at: string
          icon: string
          id: string
          name: string
          note: string
          owner_id: string | null
          packed: boolean
          quantity: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          category?: string
          created_at?: string
          icon?: string
          id?: string
          name: string
          note?: string
          owner_id?: string | null
          packed?: boolean
          quantity?: string
        }
        Update: {
          added_by?: string | null
          category?: string
          created_at?: string
          icon?: string
          id?: string
          name?: string
          note?: string
          owner_id?: string | null
          packed?: boolean
          quantity?: string
        }
        Relationships: [
          {
            foreignKeyName: "gear_items_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gear_items_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      member_devices: {
        Row: {
          created_at: string
          member_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          member_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_devices_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          accessory: string
          color: string
          display_name: string
          id: string
          name_key: string | null
          photo: string | null
        }
        ComputedFields: never
        Insert: {
          accessory?: string
          color?: string
          display_name: string
          id?: string
          name_key?: never
          photo?: string | null
        }
        Update: {
          accessory?: string
          color?: string
          display_name?: string
          id?: string
          name_key?: never
          photo?: string | null
        }
        Relationships: []
      }
      party: {
        Row: {
          groom_ride_id: string | null
          id: number
          location_name: string | null
          location_url: string | null
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          groom_ride_id?: string | null
          id?: number
          location_name?: string | null
          location_url?: string | null
          starts_at?: string | null
        }
        Update: {
          groom_ride_id?: string | null
          id?: number
          location_name?: string | null
          location_url?: string | null
          starts_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "party_groom_ride_id_fkey"
            columns: ["groom_ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      repayments: {
        Row: {
          amount_agorot: number
          created_at: string
          created_by: string
          from_member: string
          id: string
          to_member: string
        }
        ComputedFields: never
        Insert: {
          amount_agorot: number
          created_at?: string
          created_by: string
          from_member: string
          id: string
          to_member: string
        }
        Update: {
          amount_agorot?: number
          created_at?: string
          created_by?: string
          from_member?: string
          id?: string
          to_member?: string
        }
        Relationships: [
          {
            foreignKeyName: "repayments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repayments_from_member_fkey"
            columns: ["from_member"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repayments_to_member_fkey"
            columns: ["to_member"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_notices: {
        Row: {
          created_at: string
          driver_name: string
          member_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_name: string
          member_id: string
        }
        Update: {
          created_at?: string
          driver_name?: string
          member_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_notices_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      ride_passengers: {
        Row: {
          created_at: string
          member_id: string
          ride_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_id: string
          ride_id: string
        }
        Update: {
          created_at?: string
          member_id?: string
          ride_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ride_passengers_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ride_passengers_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
        ]
      }
      rides: {
        Row: {
          created_at: string
          departs_at: string
          departure: string
          driver_id: string
          id: string
          note: string
          seats: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          departs_at?: string
          departure?: string
          driver_id: string
          id?: string
          note?: string
          seats?: number
        }
        Update: {
          created_at?: string
          departs_at?: string
          departure?: string
          driver_id?: string
          id?: string
          note?: string
          seats?: number
        }
        Relationships: [
          {
            foreignKeyName: "rides_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      shopping_items: {
        Row: {
          added_by: string | null
          bought_at: string | null
          bought_by: string | null
          category: string
          checked: boolean
          claimed_by: string | null
          created_at: string
          id: string
          name: string
          note: string
          optional: boolean
          quantity: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          bought_at?: string | null
          bought_by?: string | null
          category: string
          checked?: boolean
          claimed_by?: string | null
          created_at?: string
          id?: string
          name: string
          note?: string
          optional?: boolean
          quantity?: string
          sort?: number
        }
        Update: {
          added_by?: string | null
          bought_at?: string | null
          bought_by?: string | null
          category?: string
          checked?: boolean
          claimed_by?: string | null
          created_at?: string
          id?: string
          name?: string
          note?: string
          optional?: boolean
          quantity?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "shopping_items_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_items_bought_by_fkey"
            columns: ["bought_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shopping_items_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cancel_ride: { Args: { p_ride_id?: string }; Returns: undefined }
      claim_member: {
        Args: {
          p_admin_code?: string
          p_invite_code: string
          p_member_id?: string
        }
        Returns: string
      }
      claim_with_pin: { Args: { p_invite_code: string; p_member_id: string; p_pin: string }; Returns: Json }
      join_with_pin: { Args: { p_display_name: string; p_invite_code: string; p_pin: string }; Returns: string }
      add_member: { Args: { p_display_name: string; p_pin: string }; Returns: string }
      has_pin: { Args: Record<PropertyKey, never>; Returns: boolean }
      leave_card: { Args: Record<PropertyKey, never>; Returns: undefined }
      set_pin: { Args: { p_member_id?: string; p_pin: string }; Returns: undefined }
      clean_name: { Args: { raw: string }; Returns: string }
      create_ride: {
        Args: {
          p_confirm_move?: boolean
          p_departs_at?: string
          p_departure?: string
          p_note?: string
          p_seats?: number
        }
        Returns: string
      }
      delete_expense: { Args: { p_id: string }; Returns: undefined }
      get_invite_code: { Args: Record<PropertyKey, never>; Returns: string }
      join_party: {
        Args: { p_display_name: string; p_invite_code: string }
        Returns: string
      }
      join_ride: {
        Args: { p_confirm_move?: boolean; p_ride_id: string }
        Returns: undefined
      }
      leave_ride: { Args: Record<PropertyKey, never>; Returns: undefined }
      list_deck: { Args: { p_invite_code: string }; Returns: { accessory: string; color: string; display_name: string; id: string; photo: string | null }[] }
      list_cards: {
        Args: { p_invite_code: string }
        Returns: {
          accessory: string
          color: string
          display_name: string
          id: string
        }[]
      }
      ping: { Args: Record<PropertyKey, never>; Returns: boolean }
      release_groom: { Args: { p_ride_id?: string }; Returns: undefined }
      remove_member: { Args: { p_member_id: string }; Returns: undefined }
      save_expense: {
        Args: {
          p_amount_agorot: number
          p_id: string
          p_participant_ids?: string[]
          p_payer_id: string
          p_split_mode: Database["public"]["Enums"]["split_mode"]
          p_title: string
        }
        Returns: undefined
      }
      crown_ride: { Args: { p_ride_id: string }; Returns: undefined }
      seat_member: { Args: { p_member_id: string; p_ride_id?: string }; Returns: undefined }
      take_groom: { Args: { p_confirm_handover?: boolean }; Returns: undefined }
      update_ride: {
        Args: {
          p_departs_at: string
          p_departure: string
          p_note: string
          p_ride_id?: string
          p_seats: number
        }
        Returns: undefined
      }
      whoami: { Args: Record<PropertyKey, never>; Returns: Json }
    }
    Enums: {
      split_mode: "everyone" | "custom"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      split_mode: ["everyone", "custom"],
    },
  },
} as const

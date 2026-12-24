// Types métier, alignés sur supabase/migrations/20261112000000_init.sql.
// Astuce : une fois le projet Supabase lié, `npx supabase gen types typescript`
// peut générer les types exacts de la base.

export type UserLevel = 'debutant' | 'intermediaire' | 'expert';

export type FermentCategory =
  | 'kombucha'
  | 'kefir_eau'
  | 'kefir_lait'
  | 'kimchi'
  | 'choucroute'
  | 'legumes_lactofermentes'
  | 'miso'
  | 'tempeh'
  | 'levain'
  | 'fromage_vegetal'
  | 'vinaigre'
  | 'hydromel'
  | 'autre';

export type FermentationStatus = 'en_cours' | 'reussie' | 'ratee' | 'abandonnee';
export type EntryKind = 'note' | 'mesure' | 'photo' | 'etape';
export type AnalysisVerdict = 'sain' | 'a_surveiller' | 'probleme';
export type Difficulty = 'debutant' | 'intermediaire' | 'avance';
export type RecipeFamily = 'boisson' | 'legume' | 'laitier' | 'autre';
export type Severity = 'info' | 'warning' | 'danger';

export interface Ingredient {
  name: string;
  quantity?: string;
}

export interface RecipeStep {
  day?: number;
  title: string;
  body: string;
}

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_path: string | null;
  bio: string | null;
  level: UserLevel;
  favorite_categories: FermentCategory[];
  is_premium: boolean;
  premium_expires_at: string | null;
  role: UserRole;
  onboarded: boolean;
  created_at: string;
}

export type UserRole = 'user' | 'admin';

export interface AdminStats {
  users: number;
  users_7d: number;
  premium: number;
  admins: number;
  fermentations: number;
  fermentations_active: number;
  fermentations_public: number;
  entries_7d: number;
  analyses_month: number;
  recipes: number;
  recipes_premium: number;
  recipes_community: number;
}

export interface AdminUser {
  id: string;
  email: string;
  username: string | null;
  display_name: string | null;
  role: UserRole;
  level: UserLevel;
  is_premium: boolean;
  premium_expires_at: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  fermentation_count: number;
}

export interface Fermentation {
  id: string;
  user_id: string;
  recipe_id: string | null;
  title: string;
  category: FermentCategory;
  status: FermentationStatus;
  started_at: string;
  expected_end_at: string | null;
  ended_at: string | null;
  ingredients: Ingredient[];
  vessel: string | null;
  notes: string | null;
  cover_photo_path: string | null;
  rating: number | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface FermentationEntry {
  id: string;
  fermentation_id: string;
  user_id: string;
  kind: EntryKind;
  logged_at: string;
  temperature_c: number | null;
  ph: number | null;
  observation: string | null;
  photo_path: string | null;
  created_at: string;
}

export interface AnalysisFinding {
  label: string;
  severity: 'info' | 'warning' | 'danger';
  detail: string;
}

export interface PhotoAnalysis {
  id: string;
  fermentation_id: string;
  entry_id: string | null;
  photo_path: string;
  verdict: AnalysisVerdict;
  confidence: number | null;
  mold_detected: boolean;
  kahm_detected: boolean;
  findings: AnalysisFinding[];
  summary: string;
  advice: string | null;
  created_at: string;
}

/** Fiche « vitrine » d'une recette : visible par tous, même verrouillée. */
export interface Recipe {
  id: string;
  author_id: string | null;
  slug: string;
  title: string;
  description: string | null;
  category: FermentCategory;
  family: RecipeFamily;
  difficulty: Difficulty;
  prep_minutes: number | null;
  duration_min_days: number;
  duration_max_days: number;
  yield: string | null;
  temp_min_c: number | null;
  temp_max_c: number | null;
  success_rate: number | null;
  equipment: string[];
  image_path: string | null;
  is_public: boolean;
  is_premium: boolean;
  sort_order: number;
  created_at: string;
}

export interface TroubleshootingItem {
  problem: string;
  cause: string;
  solution: string;
  severity: Severity;
}

/** Contenu d'une recette : renvoyé par Supabase seulement si l'utilisateur y a accès. */
export interface RecipeContent {
  recipe_id: string;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  tips: string[];
  troubleshooting: TroubleshootingItem[];
}

export interface UserStats {
  total: number;
  in_progress: number;
  succeeded: number;
  failed: number;
  success_rate: number | null;
}

export type NewFermentation = Pick<Fermentation, 'title' | 'category' | 'started_at'> &
  Partial<Pick<Fermentation, 'recipe_id' | 'expected_end_at' | 'ingredients' | 'vessel' | 'notes' | 'is_public'>>;

export type NewEntry = Pick<FermentationEntry, 'fermentation_id' | 'kind'> &
  Partial<Pick<FermentationEntry, 'temperature_c' | 'ph' | 'observation' | 'logged_at'>>;

/** Ligne de la vue public_feed. */
export interface FeedItem
  extends Pick<Fermentation, 'id' | 'user_id' | 'title' | 'category' | 'status' | 'started_at' | 'cover_photo_path' | 'created_at'>,
    Author {
  level: UserLevel;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
}

export type Author = Pick<Profile, 'username' | 'display_name' | 'avatar_path'>;

export interface Comment {
  id: string;
  fermentation_id: string;
  user_id: string;
  body: string;
  created_at: string;
  author: Author | null;
}

export type ListingCategory = 'starter' | 'kit' | 'bocal' | 'materiel' | 'autre';
export type ListingStatus = 'brouillon' | 'active' | 'epuisee' | 'archivee';

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  category: ListingCategory;
  price_cents: number;
  is_exchange: boolean;
  photo_paths: string[];
  ships_from: string | null;
  status: ListingStatus;
  created_at: string;
  seller: Author | null;
}

export type ListingInput = Pick<
  Listing,
  'title' | 'description' | 'category' | 'price_cents' | 'is_exchange' | 'photo_paths' | 'ships_from' | 'status'
>;

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  last_message_at: string;
  listing: Pick<Listing, 'id' | 'title'> | null;
  members: { user_id: string; last_read_at: string; profile: Author | null }[];
  messages: Pick<Message, 'body' | 'sender_id' | 'created_at'>[];
}

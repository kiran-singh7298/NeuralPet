--
-- PostgreSQL database dump
--

\restrict inx0TKPy7sGFf6WM5uGRnwyGMVoXCWbtQfRit7EOaJILff1U5ewwL09h779hfvc

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: achievements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.achievements (
    achievement_id integer NOT NULL,
    achievement_name character varying(100) NOT NULL,
    description text NOT NULL,
    category character varying(30) NOT NULL,
    requirement_type character varying(50) NOT NULL,
    requirement_value integer DEFAULT 1 NOT NULL,
    reward_xp integer DEFAULT 50 NOT NULL,
    icon_name character varying(100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT achievements_category_check CHECK (((category)::text = ANY ((ARRAY['adoption'::character varying, 'care'::character varying, 'training'::character varying, 'bonding'::character varying, 'education'::character varying, 'milestone'::character varying])::text[]))),
    CONSTRAINT achievements_requirement_value_check CHECK ((requirement_value > 0)),
    CONSTRAINT achievements_reward_xp_check CHECK ((reward_xp >= 0))
);


--
-- Name: achievements_achievement_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.achievements_achievement_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: achievements_achievement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.achievements_achievement_id_seq OWNED BY public.achievements.achievement_id;


--
-- Name: care_activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.care_activities (
    activity_id bigint NOT NULL,
    pet_id integer NOT NULL,
    activity_type character varying(30) NOT NULL,
    duration_seconds integer DEFAULT 0 NOT NULL,
    stats_before jsonb DEFAULT '{}'::jsonb NOT NULL,
    stats_after jsonb DEFAULT '{}'::jsonb NOT NULL,
    experience_earned integer DEFAULT 0 NOT NULL,
    activity_details jsonb DEFAULT '{}'::jsonb NOT NULL,
    performed_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT care_activities_activity_type_check CHECK (((activity_type)::text = ANY ((ARRAY['feed'::character varying, 'drink'::character varying, 'play'::character varying, 'sleep'::character varying, 'groom'::character varying, 'bathe'::character varying, 'walk'::character varying, 'pet'::character varying, 'train'::character varying, 'health_check'::character varying])::text[]))),
    CONSTRAINT care_activities_duration_seconds_check CHECK ((duration_seconds >= 0)),
    CONSTRAINT care_activities_experience_earned_check CHECK ((experience_earned >= 0))
);


--
-- Name: care_activities_activity_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.care_activities_activity_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: care_activities_activity_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.care_activities_activity_id_seq OWNED BY public.care_activities.activity_id;


--
-- Name: educational_lessons; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.educational_lessons (
    lesson_id integer NOT NULL,
    species_id integer,
    lesson_title character varying(150) NOT NULL,
    category character varying(30) NOT NULL,
    lesson_content text NOT NULL,
    difficulty_level character varying(20) DEFAULT 'beginner'::character varying NOT NULL,
    estimated_minutes integer DEFAULT 5 NOT NULL,
    quiz_data jsonb DEFAULT '[]'::jsonb NOT NULL,
    reward_xp integer DEFAULT 50 NOT NULL,
    is_published boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT educational_lessons_category_check CHECK (((category)::text = ANY ((ARRAY['nutrition'::character varying, 'hygiene'::character varying, 'health'::character varying, 'training'::character varying, 'behavior'::character varying, 'safety'::character varying, 'responsibility'::character varying])::text[]))),
    CONSTRAINT educational_lessons_difficulty_level_check CHECK (((difficulty_level)::text = ANY ((ARRAY['beginner'::character varying, 'intermediate'::character varying, 'advanced'::character varying])::text[]))),
    CONSTRAINT educational_lessons_estimated_minutes_check CHECK ((estimated_minutes > 0)),
    CONSTRAINT educational_lessons_reward_xp_check CHECK ((reward_xp >= 0))
);


--
-- Name: educational_lessons_lesson_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.educational_lessons_lesson_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: educational_lessons_lesson_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.educational_lessons_lesson_id_seq OWNED BY public.educational_lessons.lesson_id;


--
-- Name: inventory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory (
    inventory_id bigint NOT NULL,
    user_id integer NOT NULL,
    item_name character varying(100) NOT NULL,
    item_type character varying(30) NOT NULL,
    quantity integer DEFAULT 1 NOT NULL,
    item_effects jsonb DEFAULT '{}'::jsonb NOT NULL,
    image_url text,
    acquired_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT inventory_item_type_check CHECK (((item_type)::text = ANY ((ARRAY['food'::character varying, 'treat'::character varying, 'toy'::character varying, 'grooming'::character varying, 'accessory'::character varying, 'medicine'::character varying])::text[]))),
    CONSTRAINT inventory_quantity_check CHECK ((quantity >= 0))
);


--
-- Name: inventory_inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inventory_inventory_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inventory_inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inventory_inventory_id_seq OWNED BY public.inventory.inventory_id;


--
-- Name: learned_behaviors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learned_behaviors (
    behavior_id bigint NOT NULL,
    pet_id integer NOT NULL,
    command_id integer NOT NULL,
    state_key character varying(150) NOT NULL,
    action_name character varying(100) NOT NULL,
    q_value double precision DEFAULT 0 NOT NULL,
    times_selected integer DEFAULT 0 NOT NULL,
    cumulative_reward double precision DEFAULT 0 NOT NULL,
    last_trained_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT learned_behaviors_times_selected_check CHECK ((times_selected >= 0))
);


--
-- Name: learned_behaviors_behavior_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learned_behaviors_behavior_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learned_behaviors_behavior_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learned_behaviors_behavior_id_seq OWNED BY public.learned_behaviors.behavior_id;


--
-- Name: learning_progress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.learning_progress (
    progress_id bigint NOT NULL,
    user_id integer NOT NULL,
    lesson_id integer NOT NULL,
    completion_percentage integer DEFAULT 0 NOT NULL,
    quiz_score integer,
    attempts integer DEFAULT 0 NOT NULL,
    is_completed boolean DEFAULT false NOT NULL,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT learning_progress_attempts_check CHECK ((attempts >= 0)),
    CONSTRAINT learning_progress_completion_percentage_check CHECK (((completion_percentage >= 0) AND (completion_percentage <= 100))),
    CONSTRAINT learning_progress_quiz_score_check CHECK (((quiz_score >= 0) AND (quiz_score <= 100)))
);


--
-- Name: learning_progress_progress_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.learning_progress_progress_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: learning_progress_progress_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.learning_progress_progress_id_seq OWNED BY public.learning_progress.progress_id;


--
-- Name: pet_achievements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_achievements (
    pet_achievement_id bigint NOT NULL,
    pet_id integer NOT NULL,
    achievement_id integer NOT NULL,
    unlocked_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: pet_achievements_pet_achievement_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_achievements_pet_achievement_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_achievements_pet_achievement_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_achievements_pet_achievement_id_seq OWNED BY public.pet_achievements.pet_achievement_id;


--
-- Name: pet_breeds; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_breeds (
    breed_id integer NOT NULL,
    species_id integer NOT NULL,
    breed_name character varying(100) NOT NULL,
    description text,
    size_category character varying(20) NOT NULL,
    base_energy integer DEFAULT 70 NOT NULL,
    base_playfulness integer DEFAULT 70 NOT NULL,
    base_trainability integer DEFAULT 70 NOT NULL,
    image_url text,
    model_path text,
    is_available boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_breeds_base_energy_check CHECK (((base_energy >= 0) AND (base_energy <= 100))),
    CONSTRAINT pet_breeds_base_playfulness_check CHECK (((base_playfulness >= 0) AND (base_playfulness <= 100))),
    CONSTRAINT pet_breeds_base_trainability_check CHECK (((base_trainability >= 0) AND (base_trainability <= 100))),
    CONSTRAINT pet_breeds_size_category_check CHECK (((size_category)::text = ANY ((ARRAY['small'::character varying, 'medium'::character varying, 'large'::character varying])::text[])))
);


--
-- Name: pet_breeds_breed_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_breeds_breed_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_breeds_breed_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_breeds_breed_id_seq OWNED BY public.pet_breeds.breed_id;


--
-- Name: pet_care_schedules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_care_schedules (
    schedule_id bigint NOT NULL,
    pet_id integer NOT NULL,
    care_type character varying(30) NOT NULL,
    care_name character varying(100) NOT NULL,
    due_at timestamp with time zone NOT NULL,
    completed_at timestamp with time zone,
    status character varying(20) DEFAULT 'pending'::character varying,
    reminder_enabled boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pet_care_schedules_care_type_check CHECK (((care_type)::text = ANY ((ARRAY['vaccination'::character varying, 'deworming'::character varying, 'health_check'::character varying, 'brushing'::character varying, 'bathing'::character varying, 'teeth_cleaning'::character varying, 'nail_trimming'::character varying])::text[]))),
    CONSTRAINT pet_care_schedules_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[])))
);


--
-- Name: pet_care_schedules_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_care_schedules_schedule_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_care_schedules_schedule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_care_schedules_schedule_id_seq OWNED BY public.pet_care_schedules.schedule_id;


--
-- Name: pet_commands; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_commands (
    command_id integer NOT NULL,
    species_id integer NOT NULL,
    command_name character varying(50) NOT NULL,
    description text,
    difficulty_level integer DEFAULT 1 NOT NULL,
    animation_name character varying(100),
    reward_points integer DEFAULT 10 NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_commands_difficulty_level_check CHECK (((difficulty_level >= 1) AND (difficulty_level <= 5))),
    CONSTRAINT pet_commands_reward_points_check CHECK ((reward_points >= 0))
);


--
-- Name: pet_commands_command_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_commands_command_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_commands_command_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_commands_command_id_seq OWNED BY public.pet_commands.command_id;


--
-- Name: pet_health_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_health_records (
    record_id bigint NOT NULL,
    pet_id integer NOT NULL,
    care_type character varying(30) NOT NULL,
    care_name character varying(100) NOT NULL,
    description text,
    health_before integer,
    health_after integer,
    experience_earned integer DEFAULT 0,
    performed_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    next_due_at timestamp with time zone,
    notes text,
    CONSTRAINT pet_health_records_care_type_check CHECK (((care_type)::text = ANY ((ARRAY['vaccination'::character varying, 'deworming'::character varying, 'health_check'::character varying, 'brushing'::character varying, 'bathing'::character varying, 'teeth_cleaning'::character varying, 'nail_trimming'::character varying])::text[]))),
    CONSTRAINT pet_health_records_experience_earned_check CHECK ((experience_earned >= 0)),
    CONSTRAINT pet_health_records_health_after_check CHECK (((health_after >= 0) AND (health_after <= 100))),
    CONSTRAINT pet_health_records_health_before_check CHECK (((health_before >= 0) AND (health_before <= 100)))
);


--
-- Name: pet_health_records_record_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_health_records_record_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_health_records_record_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_health_records_record_id_seq OWNED BY public.pet_health_records.record_id;


--
-- Name: pet_memories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_memories (
    memory_id bigint NOT NULL,
    pet_id integer NOT NULL,
    memory_type character varying(30) NOT NULL,
    memory_title character varying(150) NOT NULL,
    memory_description text,
    emotional_value integer DEFAULT 0 NOT NULL,
    importance integer DEFAULT 50 NOT NULL,
    memory_data jsonb DEFAULT '{}'::jsonb NOT NULL,
    recall_count integer DEFAULT 0 NOT NULL,
    last_recalled_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_memories_emotional_value_check CHECK (((emotional_value >= '-100'::integer) AND (emotional_value <= 100))),
    CONSTRAINT pet_memories_importance_check CHECK (((importance >= 0) AND (importance <= 100))),
    CONSTRAINT pet_memories_memory_type_check CHECK (((memory_type)::text = ANY ((ARRAY['interaction'::character varying, 'training'::character varying, 'achievement'::character varying, 'experience'::character varying, 'milestone'::character varying, 'preference'::character varying])::text[]))),
    CONSTRAINT pet_memories_recall_count_check CHECK ((recall_count >= 0))
);


--
-- Name: pet_memories_memory_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_memories_memory_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_memories_memory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_memories_memory_id_seq OWNED BY public.pet_memories.memory_id;


--
-- Name: pet_personalities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_personalities (
    personality_id integer NOT NULL,
    pet_id integer NOT NULL,
    friendliness numeric(5,2) DEFAULT 50 NOT NULL,
    curiosity numeric(5,2) DEFAULT 50 NOT NULL,
    playfulness numeric(5,2) DEFAULT 50 NOT NULL,
    independence numeric(5,2) DEFAULT 50 NOT NULL,
    obedience numeric(5,2) DEFAULT 10 NOT NULL,
    adaptability numeric(5,2) DEFAULT 50 NOT NULL,
    trust numeric(5,2) DEFAULT 20 NOT NULL,
    sociability numeric(5,2) DEFAULT 50 NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_personalities_adaptability_check CHECK (((adaptability >= (0)::numeric) AND (adaptability <= (100)::numeric))),
    CONSTRAINT pet_personalities_curiosity_check CHECK (((curiosity >= (0)::numeric) AND (curiosity <= (100)::numeric))),
    CONSTRAINT pet_personalities_friendliness_check CHECK (((friendliness >= (0)::numeric) AND (friendliness <= (100)::numeric))),
    CONSTRAINT pet_personalities_independence_check CHECK (((independence >= (0)::numeric) AND (independence <= (100)::numeric))),
    CONSTRAINT pet_personalities_obedience_check CHECK (((obedience >= (0)::numeric) AND (obedience <= (100)::numeric))),
    CONSTRAINT pet_personalities_playfulness_check CHECK (((playfulness >= (0)::numeric) AND (playfulness <= (100)::numeric))),
    CONSTRAINT pet_personalities_sociability_check CHECK (((sociability >= (0)::numeric) AND (sociability <= (100)::numeric))),
    CONSTRAINT pet_personalities_trust_check CHECK (((trust >= (0)::numeric) AND (trust <= (100)::numeric)))
);


--
-- Name: pet_personalities_personality_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_personalities_personality_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_personalities_personality_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_personalities_personality_id_seq OWNED BY public.pet_personalities.personality_id;


--
-- Name: pet_species; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_species (
    species_id integer NOT NULL,
    species_name character varying(50) NOT NULL,
    description text,
    care_difficulty character varying(20) DEFAULT 'beginner'::character varying NOT NULL,
    image_url text,
    is_available boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_species_care_difficulty_check CHECK (((care_difficulty)::text = ANY ((ARRAY['beginner'::character varying, 'intermediate'::character varying, 'advanced'::character varying])::text[])))
);


--
-- Name: pet_species_species_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_species_species_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_species_species_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_species_species_id_seq OWNED BY public.pet_species.species_id;


--
-- Name: pet_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pet_stats (
    stat_id integer NOT NULL,
    pet_id integer NOT NULL,
    hunger integer DEFAULT 20 NOT NULL,
    happiness integer DEFAULT 80 NOT NULL,
    energy integer DEFAULT 100 NOT NULL,
    cleanliness integer DEFAULT 100 NOT NULL,
    health integer DEFAULT 100 NOT NULL,
    thirst integer DEFAULT 20 NOT NULL,
    bond integer DEFAULT 10 NOT NULL,
    stress integer DEFAULT 0 NOT NULL,
    last_calculated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pet_stats_bond_check CHECK (((bond >= 0) AND (bond <= 100))),
    CONSTRAINT pet_stats_cleanliness_check CHECK (((cleanliness >= 0) AND (cleanliness <= 100))),
    CONSTRAINT pet_stats_energy_check CHECK (((energy >= 0) AND (energy <= 100))),
    CONSTRAINT pet_stats_happiness_check CHECK (((happiness >= 0) AND (happiness <= 100))),
    CONSTRAINT pet_stats_health_check CHECK (((health >= 0) AND (health <= 100))),
    CONSTRAINT pet_stats_hunger_check CHECK (((hunger >= 0) AND (hunger <= 100))),
    CONSTRAINT pet_stats_stress_check CHECK (((stress >= 0) AND (stress <= 100))),
    CONSTRAINT pet_stats_thirst_check CHECK (((thirst >= 0) AND (thirst <= 100)))
);


--
-- Name: pet_stats_stat_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pet_stats_stat_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pet_stats_stat_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pet_stats_stat_id_seq OWNED BY public.pet_stats.stat_id;


--
-- Name: pets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.pets (
    pet_id integer NOT NULL,
    user_id integer NOT NULL,
    breed_id integer NOT NULL,
    pet_name character varying(50) NOT NULL,
    gender character varying(10) NOT NULL,
    color character varying(50),
    age_days integer DEFAULT 0 NOT NULL,
    life_stage character varying(20) DEFAULT 'baby'::character varying NOT NULL,
    experience_points integer DEFAULT 0 NOT NULL,
    pet_level integer DEFAULT 1 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    vacation_mode boolean DEFAULT false NOT NULL,
    adopted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_interaction_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT pets_age_days_check CHECK ((age_days >= 0)),
    CONSTRAINT pets_experience_points_check CHECK ((experience_points >= 0)),
    CONSTRAINT pets_gender_check CHECK (((gender)::text = ANY ((ARRAY['male'::character varying, 'female'::character varying])::text[]))),
    CONSTRAINT pets_life_stage_check CHECK (((life_stage)::text = ANY ((ARRAY['baby'::character varying, 'young'::character varying, 'adult'::character varying, 'senior'::character varying])::text[]))),
    CONSTRAINT pets_pet_level_check CHECK ((pet_level >= 1))
);


--
-- Name: pets_pet_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.pets_pet_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: pets_pet_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.pets_pet_id_seq OWNED BY public.pets.pet_id;


--
-- Name: shop_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shop_items (
    shop_item_id integer NOT NULL,
    item_name character varying(100) NOT NULL,
    item_type character varying(30) NOT NULL,
    quantity integer NOT NULL,
    coin_price integer NOT NULL,
    description text,
    is_available boolean DEFAULT true NOT NULL,
    CONSTRAINT shop_items_coin_price_check CHECK ((coin_price > 0)),
    CONSTRAINT shop_items_item_type_check CHECK (((item_type)::text = ANY ((ARRAY['food'::character varying, 'treat'::character varying, 'toy'::character varying, 'grooming'::character varying, 'accessory'::character varying, 'medicine'::character varying])::text[]))),
    CONSTRAINT shop_items_quantity_check CHECK ((quantity > 0))
);


--
-- Name: shop_items_shop_item_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shop_items_shop_item_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shop_items_shop_item_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shop_items_shop_item_id_seq OWNED BY public.shop_items.shop_item_id;


--
-- Name: training_attempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.training_attempts (
    attempt_id bigint NOT NULL,
    session_id bigint NOT NULL,
    state_before character varying(150) NOT NULL,
    selected_action character varying(100) NOT NULL,
    reward double precision DEFAULT 0 NOT NULL,
    state_after character varying(150) NOT NULL,
    q_value_before double precision DEFAULT 0 NOT NULL,
    q_value_after double precision DEFAULT 0 NOT NULL,
    is_successful boolean DEFAULT false NOT NULL,
    is_terminal boolean DEFAULT false NOT NULL,
    feedback_type character varying(20) DEFAULT 'none'::character varying NOT NULL,
    attempted_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT training_attempts_feedback_type_check CHECK (((feedback_type)::text = ANY ((ARRAY['treat'::character varying, 'praise'::character varying, 'none'::character varying])::text[])))
);


--
-- Name: training_attempts_attempt_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.training_attempts_attempt_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: training_attempts_attempt_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.training_attempts_attempt_id_seq OWNED BY public.training_attempts.attempt_id;


--
-- Name: training_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.training_sessions (
    session_id bigint NOT NULL,
    pet_id integer NOT NULL,
    command_id integer NOT NULL,
    total_attempts integer DEFAULT 0 NOT NULL,
    successful_attempts integer DEFAULT 0 NOT NULL,
    failed_attempts integer DEFAULT 0 NOT NULL,
    total_reward numeric(12,4) DEFAULT 0 NOT NULL,
    session_status character varying(20) DEFAULT 'in_progress'::character varying NOT NULL,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    ended_at timestamp with time zone,
    CONSTRAINT training_sessions_check CHECK (((successful_attempts + failed_attempts) = total_attempts)),
    CONSTRAINT training_sessions_check1 CHECK (((ended_at IS NULL) OR (ended_at >= started_at))),
    CONSTRAINT training_sessions_failed_attempts_check CHECK ((failed_attempts >= 0)),
    CONSTRAINT training_sessions_session_status_check CHECK (((session_status)::text = ANY ((ARRAY['in_progress'::character varying, 'completed'::character varying, 'cancelled'::character varying])::text[]))),
    CONSTRAINT training_sessions_successful_attempts_check CHECK ((successful_attempts >= 0)),
    CONSTRAINT training_sessions_total_attempts_check CHECK ((total_attempts >= 0))
);


--
-- Name: training_sessions_session_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.training_sessions_session_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: training_sessions_session_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.training_sessions_session_id_seq OWNED BY public.training_sessions.session_id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    full_name character varying(100) NOT NULL,
    username character varying(50) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    avatar_url text,
    account_status character varying(20) DEFAULT 'active'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    coin_balance integer DEFAULT 100 NOT NULL,
    CONSTRAINT users_account_status_check CHECK (((account_status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying])::text[]))),
    CONSTRAINT users_coin_balance_check CHECK ((coin_balance >= 0))
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.users.user_id;


--
-- Name: achievements achievement_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.achievements ALTER COLUMN achievement_id SET DEFAULT nextval('public.achievements_achievement_id_seq'::regclass);


--
-- Name: care_activities activity_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.care_activities ALTER COLUMN activity_id SET DEFAULT nextval('public.care_activities_activity_id_seq'::regclass);


--
-- Name: educational_lessons lesson_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.educational_lessons ALTER COLUMN lesson_id SET DEFAULT nextval('public.educational_lessons_lesson_id_seq'::regclass);


--
-- Name: inventory inventory_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory ALTER COLUMN inventory_id SET DEFAULT nextval('public.inventory_inventory_id_seq'::regclass);


--
-- Name: learned_behaviors behavior_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learned_behaviors ALTER COLUMN behavior_id SET DEFAULT nextval('public.learned_behaviors_behavior_id_seq'::regclass);


--
-- Name: learning_progress progress_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_progress ALTER COLUMN progress_id SET DEFAULT nextval('public.learning_progress_progress_id_seq'::regclass);


--
-- Name: pet_achievements pet_achievement_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_achievements ALTER COLUMN pet_achievement_id SET DEFAULT nextval('public.pet_achievements_pet_achievement_id_seq'::regclass);


--
-- Name: pet_breeds breed_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_breeds ALTER COLUMN breed_id SET DEFAULT nextval('public.pet_breeds_breed_id_seq'::regclass);


--
-- Name: pet_care_schedules schedule_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_care_schedules ALTER COLUMN schedule_id SET DEFAULT nextval('public.pet_care_schedules_schedule_id_seq'::regclass);


--
-- Name: pet_commands command_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_commands ALTER COLUMN command_id SET DEFAULT nextval('public.pet_commands_command_id_seq'::regclass);


--
-- Name: pet_health_records record_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_health_records ALTER COLUMN record_id SET DEFAULT nextval('public.pet_health_records_record_id_seq'::regclass);


--
-- Name: pet_memories memory_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_memories ALTER COLUMN memory_id SET DEFAULT nextval('public.pet_memories_memory_id_seq'::regclass);


--
-- Name: pet_personalities personality_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_personalities ALTER COLUMN personality_id SET DEFAULT nextval('public.pet_personalities_personality_id_seq'::regclass);


--
-- Name: pet_species species_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_species ALTER COLUMN species_id SET DEFAULT nextval('public.pet_species_species_id_seq'::regclass);


--
-- Name: pet_stats stat_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_stats ALTER COLUMN stat_id SET DEFAULT nextval('public.pet_stats_stat_id_seq'::regclass);


--
-- Name: pets pet_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets ALTER COLUMN pet_id SET DEFAULT nextval('public.pets_pet_id_seq'::regclass);


--
-- Name: shop_items shop_item_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_items ALTER COLUMN shop_item_id SET DEFAULT nextval('public.shop_items_shop_item_id_seq'::regclass);


--
-- Name: training_attempts attempt_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_attempts ALTER COLUMN attempt_id SET DEFAULT nextval('public.training_attempts_attempt_id_seq'::regclass);


--
-- Name: training_sessions session_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_sessions ALTER COLUMN session_id SET DEFAULT nextval('public.training_sessions_session_id_seq'::regclass);


--
-- Name: users user_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- Name: achievements achievements_achievement_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.achievements
    ADD CONSTRAINT achievements_achievement_name_key UNIQUE (achievement_name);


--
-- Name: achievements achievements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.achievements
    ADD CONSTRAINT achievements_pkey PRIMARY KEY (achievement_id);


--
-- Name: care_activities care_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.care_activities
    ADD CONSTRAINT care_activities_pkey PRIMARY KEY (activity_id);


--
-- Name: educational_lessons educational_lessons_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.educational_lessons
    ADD CONSTRAINT educational_lessons_pkey PRIMARY KEY (lesson_id);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (inventory_id);


--
-- Name: inventory inventory_user_id_item_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_user_id_item_name_key UNIQUE (user_id, item_name);


--
-- Name: learned_behaviors learned_behaviors_pet_id_command_id_state_key_action_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learned_behaviors
    ADD CONSTRAINT learned_behaviors_pet_id_command_id_state_key_action_name_key UNIQUE (pet_id, command_id, state_key, action_name);


--
-- Name: learned_behaviors learned_behaviors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learned_behaviors
    ADD CONSTRAINT learned_behaviors_pkey PRIMARY KEY (behavior_id);


--
-- Name: learning_progress learning_progress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_progress
    ADD CONSTRAINT learning_progress_pkey PRIMARY KEY (progress_id);


--
-- Name: learning_progress learning_progress_user_id_lesson_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_progress
    ADD CONSTRAINT learning_progress_user_id_lesson_id_key UNIQUE (user_id, lesson_id);


--
-- Name: pet_achievements pet_achievements_pet_id_achievement_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_achievements
    ADD CONSTRAINT pet_achievements_pet_id_achievement_id_key UNIQUE (pet_id, achievement_id);


--
-- Name: pet_achievements pet_achievements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_achievements
    ADD CONSTRAINT pet_achievements_pkey PRIMARY KEY (pet_achievement_id);


--
-- Name: pet_breeds pet_breeds_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_breeds
    ADD CONSTRAINT pet_breeds_pkey PRIMARY KEY (breed_id);


--
-- Name: pet_breeds pet_breeds_species_id_breed_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_breeds
    ADD CONSTRAINT pet_breeds_species_id_breed_name_key UNIQUE (species_id, breed_name);


--
-- Name: pet_care_schedules pet_care_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_care_schedules
    ADD CONSTRAINT pet_care_schedules_pkey PRIMARY KEY (schedule_id);


--
-- Name: pet_commands pet_commands_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_commands
    ADD CONSTRAINT pet_commands_pkey PRIMARY KEY (command_id);


--
-- Name: pet_commands pet_commands_species_id_command_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_commands
    ADD CONSTRAINT pet_commands_species_id_command_name_key UNIQUE (species_id, command_name);


--
-- Name: pet_health_records pet_health_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_health_records
    ADD CONSTRAINT pet_health_records_pkey PRIMARY KEY (record_id);


--
-- Name: pet_memories pet_memories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_memories
    ADD CONSTRAINT pet_memories_pkey PRIMARY KEY (memory_id);


--
-- Name: pet_personalities pet_personalities_pet_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_personalities
    ADD CONSTRAINT pet_personalities_pet_id_key UNIQUE (pet_id);


--
-- Name: pet_personalities pet_personalities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_personalities
    ADD CONSTRAINT pet_personalities_pkey PRIMARY KEY (personality_id);


--
-- Name: pet_species pet_species_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_species
    ADD CONSTRAINT pet_species_pkey PRIMARY KEY (species_id);


--
-- Name: pet_species pet_species_species_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_species
    ADD CONSTRAINT pet_species_species_name_key UNIQUE (species_name);


--
-- Name: pet_stats pet_stats_pet_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_stats
    ADD CONSTRAINT pet_stats_pet_id_key UNIQUE (pet_id);


--
-- Name: pet_stats pet_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_stats
    ADD CONSTRAINT pet_stats_pkey PRIMARY KEY (stat_id);


--
-- Name: pets pets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_pkey PRIMARY KEY (pet_id);


--
-- Name: shop_items shop_items_item_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_items
    ADD CONSTRAINT shop_items_item_name_key UNIQUE (item_name);


--
-- Name: shop_items shop_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shop_items
    ADD CONSTRAINT shop_items_pkey PRIMARY KEY (shop_item_id);


--
-- Name: training_attempts training_attempts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_attempts
    ADD CONSTRAINT training_attempts_pkey PRIMARY KEY (attempt_id);


--
-- Name: training_sessions training_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_sessions
    ADD CONSTRAINT training_sessions_pkey PRIMARY KEY (session_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_care_activities_pet_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_care_activities_pet_time ON public.care_activities USING btree (pet_id, performed_at DESC);


--
-- Name: idx_care_schedules_pet; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_care_schedules_pet ON public.pet_care_schedules USING btree (pet_id, status, due_at);


--
-- Name: idx_health_records_pet; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_health_records_pet ON public.pet_health_records USING btree (pet_id, performed_at DESC);


--
-- Name: idx_learning_progress_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_learning_progress_user ON public.learning_progress USING btree (user_id);


--
-- Name: idx_pet_memories_pet; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pet_memories_pet ON public.pet_memories USING btree (pet_id, created_at DESC);


--
-- Name: idx_pets_user; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pets_user ON public.pets USING btree (user_id);


--
-- Name: idx_training_attempts_session; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_training_attempts_session ON public.training_attempts USING btree (session_id, attempted_at);


--
-- Name: idx_training_sessions_pet; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_training_sessions_pet ON public.training_sessions USING btree (pet_id, started_at DESC);


--
-- Name: care_activities care_activities_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.care_activities
    ADD CONSTRAINT care_activities_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: educational_lessons educational_lessons_species_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.educational_lessons
    ADD CONSTRAINT educational_lessons_species_id_fkey FOREIGN KEY (species_id) REFERENCES public.pet_species(species_id);


--
-- Name: inventory inventory_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: learned_behaviors learned_behaviors_command_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learned_behaviors
    ADD CONSTRAINT learned_behaviors_command_id_fkey FOREIGN KEY (command_id) REFERENCES public.pet_commands(command_id);


--
-- Name: learned_behaviors learned_behaviors_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learned_behaviors
    ADD CONSTRAINT learned_behaviors_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: learning_progress learning_progress_lesson_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_progress
    ADD CONSTRAINT learning_progress_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.educational_lessons(lesson_id) ON DELETE CASCADE;


--
-- Name: learning_progress learning_progress_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.learning_progress
    ADD CONSTRAINT learning_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: pet_achievements pet_achievements_achievement_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_achievements
    ADD CONSTRAINT pet_achievements_achievement_id_fkey FOREIGN KEY (achievement_id) REFERENCES public.achievements(achievement_id);


--
-- Name: pet_achievements pet_achievements_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_achievements
    ADD CONSTRAINT pet_achievements_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pet_breeds pet_breeds_species_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_breeds
    ADD CONSTRAINT pet_breeds_species_id_fkey FOREIGN KEY (species_id) REFERENCES public.pet_species(species_id);


--
-- Name: pet_care_schedules pet_care_schedules_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_care_schedules
    ADD CONSTRAINT pet_care_schedules_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pet_commands pet_commands_species_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_commands
    ADD CONSTRAINT pet_commands_species_id_fkey FOREIGN KEY (species_id) REFERENCES public.pet_species(species_id);


--
-- Name: pet_health_records pet_health_records_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_health_records
    ADD CONSTRAINT pet_health_records_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pet_memories pet_memories_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_memories
    ADD CONSTRAINT pet_memories_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pet_personalities pet_personalities_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_personalities
    ADD CONSTRAINT pet_personalities_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pet_stats pet_stats_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pet_stats
    ADD CONSTRAINT pet_stats_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- Name: pets pets_breed_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_breed_id_fkey FOREIGN KEY (breed_id) REFERENCES public.pet_breeds(breed_id);


--
-- Name: pets pets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.pets
    ADD CONSTRAINT pets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE CASCADE;


--
-- Name: training_attempts training_attempts_session_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_attempts
    ADD CONSTRAINT training_attempts_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.training_sessions(session_id) ON DELETE CASCADE;


--
-- Name: training_sessions training_sessions_command_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_sessions
    ADD CONSTRAINT training_sessions_command_id_fkey FOREIGN KEY (command_id) REFERENCES public.pet_commands(command_id);


--
-- Name: training_sessions training_sessions_pet_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.training_sessions
    ADD CONSTRAINT training_sessions_pet_id_fkey FOREIGN KEY (pet_id) REFERENCES public.pets(pet_id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict inx0TKPy7sGFf6WM5uGRnwyGMVoXCWbtQfRit7EOaJILff1U5ewwL09h779hfvc


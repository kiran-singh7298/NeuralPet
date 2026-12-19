--
-- PostgreSQL database dump
--

\restrict XKx8gn8vpKDTl3WCpg1C48yVFqt0NRFc9aogxI2hyGSdnt4B2MPABvexHdtquXG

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

--
-- Data for Name: achievements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.achievements (achievement_id, achievement_name, description, category, requirement_type, requirement_value, reward_xp, icon_name, created_at) FROM stdin;
1	A New Beginning	Adopt your first pet.	adoption	adoption	1	50	heart	2026-12-15 11:29:20.339697+05:30
2	Responsible Owner	Complete 50 care activities.	care	care_count	50	100	shield-check	2026-12-15 11:29:20.339697+05:30
3	First Trick	Master your first command.	training	mastered_commands	1	100	star	2026-12-15 11:29:20.339697+05:30
4	Master Trainer	Master all ten initial commands.	training	mastered_commands	10	500	trophy	2026-12-15 11:29:20.339697+05:30
5	Best Friends	Reach a bond level of 100.	bonding	bond_level	100	300	heart-handshake	2026-12-15 11:29:20.339697+05:30
6	Pet Care Expert	Complete five educational lessons.	education	lessons_completed	5	200	graduation-cap	2026-12-15 11:29:20.339697+05:30
7	Playtime Champion	Play with your pet 100 times.	care	play_count	100	250	gamepad-2	2026-12-15 11:29:20.339697+05:30
8	Growing Together	Reach pet level 10.	milestone	pet_level	10	500	award	2026-12-15 11:29:20.339697+05:30
\.


--
-- Data for Name: pet_species; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pet_species (species_id, species_name, description, care_difficulty, image_url, is_available, created_at) FROM stdin;
1	Dog	A loyal and playful companion.	intermediate	\N	t	2026-12-15 11:13:12.494019+05:30
2	Cat	A curious and independent companion.	intermediate	\N	f	2026-12-15 11:13:12.494019+05:30
3	Rabbit	A gentle and social companion.	advanced	\N	f	2026-12-15 11:13:12.494019+05:30
4	Bird	An intelligent and active companion.	advanced	\N	f	2026-12-15 11:13:12.494019+05:30
5	Hamster	A small and curious companion.	intermediate	\N	f	2026-12-15 11:13:12.494019+05:30
6	Fish	An aquatic companion.	intermediate	\N	f	2026-12-15 11:13:12.494019+05:30
\.


--
-- Data for Name: pet_breeds; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pet_breeds (breed_id, species_id, breed_name, description, size_category, base_energy, base_playfulness, base_trainability, image_url, model_path, is_available, created_at) FROM stdin;
1	1	Golden Retriever	A friendly virtual companion.	large	85	90	90	\N	\N	t	2026-12-15 11:17:18.524224+05:30
2	1	German Shepherd	An active virtual companion.	large	90	80	95	\N	\N	f	2026-12-15 11:17:18.524224+05:30
3	1	Labrador Retriever	A playful virtual companion.	large	90	95	90	\N	\N	f	2026-12-15 11:17:18.524224+05:30
4	1	Beagle	A curious virtual companion.	medium	85	90	65	\N	\N	f	2026-12-15 11:17:18.524224+05:30
5	1	Siberian Husky	An energetic virtual companion.	large	95	85	70	\N	\N	f	2026-12-15 11:17:18.524224+05:30
6	1	Pomeranian	A small and lively virtual companion.	small	75	85	75	\N	\N	f	2026-12-15 11:17:18.524224+05:30
7	1	Indian Pariah Dog	An adaptable virtual companion.	medium	85	80	85	\N	\N	f	2026-12-15 11:17:18.524224+05:30
8	1	Shih Tzu	A gentle virtual companion.	small	55	75	70	\N	\N	f	2026-12-15 11:17:18.524224+05:30
\.


--
-- Data for Name: pet_commands; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.pet_commands (command_id, species_id, command_name, description, difficulty_level, animation_name, reward_points, is_available, created_at) FROM stdin;
1	1	Sit	Teach the pet to sit.	1	sit	10	t	2026-12-15 11:25:40.967871+05:30
2	1	Stay	Teach the pet to remain in position.	2	stay	15	t	2026-12-15 11:25:40.967871+05:30
3	1	Come	Teach the pet to approach the owner.	1	come	10	t	2026-12-15 11:25:40.967871+05:30
4	1	Lie Down	Teach the pet to lie down.	2	lie_down	15	t	2026-12-15 11:25:40.967871+05:30
5	1	Shake Hand	Teach the pet to offer its paw.	2	shake	20	t	2026-12-15 11:25:40.967871+05:30
6	1	Fetch	Teach the pet to retrieve an object.	3	fetch	25	t	2026-12-15 11:25:40.967871+05:30
7	1	Roll Over	Teach the pet to roll over.	3	roll_over	25	t	2026-12-15 11:25:40.967871+05:30
8	1	Spin	Teach the pet to turn around.	3	spin	25	t	2026-12-15 11:25:40.967871+05:30
9	1	Jump	Teach the pet to jump.	2	jump	15	t	2026-12-15 11:25:40.967871+05:30
10	1	Speak	Teach the pet to bark on command.	2	bark	15	t	2026-12-15 11:25:40.967871+05:30
\.


--
-- Data for Name: shop_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shop_items (shop_item_id, item_name, item_type, quantity, coin_price, description, is_available) FROM stdin;
1	Puppy Food	food	10	30	Nutritious food for your virtual pet.	t
2	Training Treats	treat	10	25	Reward your pet during AI training.	t
3	Pet Shampoo	grooming	3	20	Keep your pet clean and healthy.	t
4	Cleaning Wipes	grooming	10	15	Essential supplies for pet hygiene.	t
\.


--
-- Name: achievements_achievement_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.achievements_achievement_id_seq', 8, true);


--
-- Name: pet_breeds_breed_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pet_breeds_breed_id_seq', 8, true);


--
-- Name: pet_commands_command_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pet_commands_command_id_seq', 10, true);


--
-- Name: pet_species_species_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pet_species_species_id_seq', 6, true);


--
-- Name: shop_items_shop_item_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shop_items_shop_item_id_seq', 4, true);


--
-- PostgreSQL database dump complete
--

\unrestrict XKx8gn8vpKDTl3WCpg1C48yVFqt0NRFc9aogxI2hyGSdnt4B2MPABvexHdtquXG


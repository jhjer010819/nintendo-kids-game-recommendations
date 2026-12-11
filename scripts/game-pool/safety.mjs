/**
 * Parent-safety values for the 엄마 안심 지수 that the per-game tags do not
 * carry: paid extras and online play. Keyed by game id; a game not listed is
 * `none` for both.
 *
 * spend
 *   none     추가 결제 없음 (free updates only)
 *   dlc      한 번 사면 끝나는 유료 확장·추가 코스·스위치 2 업그레이드 팩
 *   ongoing  구독, 게임 내 화폐, 반복 결제
 * online
 *   none     혼자·한 화면에서만 (or online is a trivial extra)
 *   optional 온라인 대전·협동·방문을 고를 수 있음 (Nintendo Switch Online 필요)
 *   core     온라인이 놀이의 중심이거나 필수, 모르는 사람과 자주 만남
 *
 * VERIFY lists ids whose values come from memory or thin sources and should
 * be checked against the store page before relying on them.
 */

export const SPEND = {
  dlc: [
    "mario_kart8", "mario_wonder", "kirby_discovery", "animal_crossing", "smash_ultimate", "splatoon3",
    "zelda_botw", "zelda_totk", "pokemon_scarlet", "pokemon_sword_shield", "pokemon_legends_za",
    "mario_party_jamboree", "luigis_mansion_3", "mario_rabbids_kingdom", "mario_rabbids_sparks",
    "donkey_kong_bananza", "minecraft_dungeons", "moving_out", "moving_out_2", "sonic_racing_crossworlds",
    "lego_movie_2", "lego_marvel_2", "super_bomberman_r2", "hello_kitty_island", "story_of_seasons_wonderful_life",
    "fitness_boxing_3", "story_of_seasons_bazaar", "pokemon_friends", "uno",
  ],
  ongoing: ["minecraft", "just_dance_2024", "taiko_wonderful_festival", "fall_guys", "pokemon_cafe_remix"],
};

export const ONLINE = {
  optional: [
    "mario_kart8", "mario_kart_world", "mario_wonder", "mario_maker_2", "smash_ultimate",
    "mario_party_jamboree", "mario_party_superstars", "super_mario_party", "mario_tennis_aces", "mario_golf",
    "mario_strikers", "mario_tennis_fever", "kirby_fighters2", "kirby_dream_buffet", "kirby_air_riders",
    "nintendo_sports", "switch_sports_resort", "luigis_mansion_3", "animal_crossing",
    "pokemon_scarlet", "pokemon_sword_shield", "pokemon_letsgo", "pokemon_bdsp", "pokemon_legends_za",
    "pokemon_pokopia", "splatoon_raiders", "star_fox", "minecraft", "minecraft_dungeons", "minecraft_dungeons_2",
    "overcooked", "moving_out_2", "it_takes_two", "human_fall_flat", "just_dance_2024", "sonic_racing_crossworlds",
    "team_sonic_racing", "lego_party", "super_bomberman_r2", "puyo_tetris_2", "taiko_wonderful_festival",
    "hello_kitty_island", "tetris_effect", "arms", "garfield_kart_2", "rabbids_party_of_legends", "monopoly", "uno",
  ],
  core: ["splatoon3", "fall_guys"],
};

export const VERIFY = [
  "pokemon_friends", "pokemon_pokopia", "star_fox", "splatoon_raiders", "lego_party",
  "minecraft_dungeons_2", "garfield_kart_2", "rabbids_party_of_legends", "super_bomberman_r2", "mario_kart_world",
  "kirby_air_riders", "mario_tennis_fever", "switch_sports_resort",
];

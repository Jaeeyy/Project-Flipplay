<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Media;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $curatedMedia = [
            [
                'title' => 'Shadow of the Neon City',
                'type' => 'Anime',
                'genre' => 'Action',
                'release_year' => 2024,
                'synopsis' => 'A retired cybernetic courier is pulled back into an underground syndicate war when a mysterious data chip is entrusted to her.',
            ],
            [
                'title' => 'Echoes Across the Valley',
                'type' => 'Movie',
                'genre' => 'Drama',
                'release_year' => 2023,
                'synopsis' => 'Two estranged siblings reunite at their late grandmother\'s mountain cabin and uncover decades-old letters that reshape their family history.',
            ],
            [
                'title' => 'Starlight Academy Chronicles',
                'type' => 'Series',
                'genre' => 'Fantasy',
                'release_year' => 2025,
                'synopsis' => 'At a floating boarding school for young mages, a scholarship student with no apparent powers discovers an ancient forbidden grimoire.',
            ],
            [
                'title' => 'Midnight Ramen Club',
                'type' => 'Series',
                'genre' => 'Comedy',
                'release_year' => 2022,
                'synopsis' => 'Four exhausted office workers form an unlikely bond over late-night bowls of noodles at a tiny alley stall that only opens after midnight.',
            ],
            [
                'title' => 'Crimson Horizon',
                'type' => 'Movie',
                'genre' => 'Action',
                'release_year' => 2021,
                'synopsis' => 'When a rogue solar storm knocks out global communications, a cargo pilot must navigate across an uncharted ocean to deliver vital medical supplies.',
            ],
        ];

        foreach ($curatedMedia as $item) {
            Media::firstOrCreate(
                ['title' => $item['title']],
                $item
            );
        }
    }
}

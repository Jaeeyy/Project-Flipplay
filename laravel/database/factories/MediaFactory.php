<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class MediaFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(3),
            'type' => fake()->randomElement(['Anime', 'Movie', 'Series']),
            'genre' => fake()->randomElement(['Action', 'Romance', 'Comedy', 'Fantasy', 'Drama']),
            'release_year' => fake()->numberBetween(1990, 2026),
            'synopsis' => fake()->paragraph(2),
        ];
    }
}

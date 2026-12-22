<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class Module5DemoTest extends TestCase
{
    use RefreshDatabase;

    public function test_jwt_auth_and_protected_me_endpoint(): void
    {
        $this->get('/api/me')->assertStatus(401);
        $this->getJson('/api/me')->assertStatus(401);

        $this->postJson('/api/register', [
            'name' => 'Regular User',
            'email' => 'user@example.com',
            'password' => 'password123',
        ])->assertStatus(201)
            ->assertJsonPath('user.role', 'user');

        $loginResponse = $this->postJson('/api/login', [
            'email' => 'user@example.com',
            'password' => 'password123',
        ])->assertStatus(200)
            ->assertJsonStructure(['token', 'user']);

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/me')
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'user@example.com');

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/logout')
            ->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/me')
            ->assertStatus(401);
    }

    public function test_role_middleware_and_creator_studio_crud_with_file_upload(): void
    {
        Storage::fake('public');

        $this->postJson('/api/register', [
            'name' => 'Normal User',
            'email' => 'normal@example.com',
            'password' => 'password123',
            'role' => 'user',
        ])->assertStatus(201);

        $userToken = $this->postJson('/api/login', [
            'email' => 'normal@example.com',
            'password' => 'password123',
        ])->json('token');

        $this->withHeader('Authorization', 'Bearer ' . $userToken)
            ->postJson('/api/creator-studio/media', [
                'title' => 'Blocked Media',
                'type' => 'Anime',
                'genre' => 'Action',
            ])->assertStatus(403);

        $this->postJson('/api/register', [
            'name' => 'Creator User',
            'email' => 'creator@example.com',
            'password' => 'password123',
            'role' => 'creator',
        ])->assertStatus(201)
            ->assertJsonPath('user.role', 'creator');

        $creatorToken = $this->postJson('/api/login', [
            'email' => 'creator@example.com',
            'password' => 'password123',
        ])->json('token');

        $this->withHeader('Authorization', 'Bearer ' . $creatorToken)
            ->post('/api/creator-studio/media', [
                'title' => 'Invalid File',
                'type' => 'Anime',
                'genre' => 'Action',
                'file' => UploadedFile::fake()->create('doc.txt', 100),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422);

        $createResponse = $this->withHeader('Authorization', 'Bearer ' . $creatorToken)
            ->post('/api/creator-studio/media', [
                'title' => 'FlipPlay Original',
                'type' => 'Anime',
                'genre' => 'Adventure',
                'release_year' => 2026,
                'file' => UploadedFile::fake()->image('cover.jpg', 300, 300),
            ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.title', 'FlipPlay Original');

        $mediaId = $createResponse->json('data.id');
        $filePath = $createResponse->json('data.file_path');
        $this->assertNotNull($filePath);
        Storage::disk('public')->assertExists($filePath);

        $this->getJson('/api/media')->assertStatus(200);
        $this->getJson('/api/media/' . $mediaId)->assertStatus(200);

        $this->withHeader('Authorization', 'Bearer ' . $creatorToken)
            ->patchJson('/api/creator-studio/media/' . $mediaId, [
                'title' => 'FlipPlay Original Updated',
            ])->assertStatus(200)
            ->assertJsonPath('data.title', 'FlipPlay Original Updated');

        $this->withHeader('Authorization', 'Bearer ' . $creatorToken)
            ->deleteJson('/api/creator-studio/media/' . $mediaId)
            ->assertStatus(200);

        Storage::disk('public')->assertMissing($filePath);
    }
}

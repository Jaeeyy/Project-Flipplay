<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Resources\UserResource;
use App\Http\Resources\MediaResource;
use App\Models\Media;

class UserController extends Controller
{
    public function show(User $user)
    {
        $user->load('media');

        return new UserResource($user);
    }

    public function collection(User $user)
{
    $user->load('media');

    return MediaResource::collection($user->media);
}

public function addToCollection(User $user, Media $media)
{

     if ($user->media()->where('media_id', $media->id)->exists()) {
        return response()->json([
            'message' => 'Media already exists in user collection'
        ], 409);
    }

    $user->media()->attach($media->id);

    return response()->json([
        'message' => 'Media added to collection'
    ]);
}

public function removeFromCollection(User $user, Media $media)
{

    $user->media()->detach($media->id);

    return response()->json([
        'message' => 'Media removed from collection'
    ]);
}
}

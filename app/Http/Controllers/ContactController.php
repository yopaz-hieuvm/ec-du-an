<?php

namespace App\Http\Controllers;

use App\Http\Requests\ContactRequest;
use App\Models\Contact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Contact/Index', [
            'meta' => [
                'title' => 'Contact Metmall support',
                'description' => 'Reach the Metmall team for order updates, returns, or general questions. We are here to help.',
                'image' => 'https://placehold.co/1200x630?text=Contact+Metmall',
            ],
        ]);
    }

    public function store(ContactRequest $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validated();

        $contact = Contact::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'subject' => $validated['subject'],
            'seller_order_number' => $validated['seller_order_number'] ?? null,
            'message' => $validated['message'],
            'images' => array_values($validated['images'] ?? []),
            'file_id' => $validated['file_id'] ?? null,
        ]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Thank you for reaching out. Our team will get back to you shortly.',
                'data' => ['id' => $contact->id],
            ], 201);
        }

        return redirect()
            ->route('contact.index')
            ->with('success', 'Message sent successfully.');
    }
}

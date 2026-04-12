# Thin Controller Examples

A "fat" controller has business logic and direct database queries. A "thin" controller merely coordinates logic and returns an HTTP response.

**BAD (Fat Controller):**
```php
public function store(Request $request) {
    if (!$request->has('amount')) return response('Error', 400);
    $user = User::find($request->user_id);
    if ($user->balance < $request->amount) return response('NSF', 400);
    // ... many lines of math and DB updates ...
    return response('Success');
}
```

**GOOD (Thin Controller):**
```php
public function store(CheckoutRequest $request, PaymentService $service) {
    try {
        $result = $service->processPayment($request->validated());
        return response()->json($result, 200);
    } catch (PaymentException $e) {
        return response()->json(['error' => $e->getMessage()], 400);
    }
}
```
**Goal:** Extract rules into `$service->processPayment()`.

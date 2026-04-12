from test_support import APITestCase


class AIApiTests(APITestCase):
    def test_ai_rejects_invalid_model_and_overlong_prompt(self) -> None:
        headers = self.auth_headers()

        invalid_model = self.client.post(
            "/api/ai/chat",
            headers=headers,
            json={"model": "openai", "prompt": "Summarize", "context_type": "general"},
        )
        self.assertEqual(invalid_model.status_code, 422, invalid_model.text)

        overlong_prompt = self.client.post(
            "/api/ai/chat",
            headers=headers,
            json={"model": "ollama", "prompt": "x" * 8001, "context_type": "general"},
        )
        self.assertEqual(overlong_prompt.status_code, 422, overlong_prompt.text)

    def test_viewer_cannot_use_ai_post_endpoints(self) -> None:
        self.create_user(
            email="ai.viewer@minisoc.local",
            full_name="AI Viewer",
            role_name="viewer",
            password="ViewerAiPass123!",
        )
        headers = self.auth_headers(email="ai.viewer@minisoc.local", password="ViewerAiPass123!")

        response = self.client.post(
            "/api/ai/chat",
            headers=headers,
            json={"model": "ollama", "prompt": "Summarize", "context_type": "general"},
        )

        self.assertEqual(response.status_code, 403, response.text)

    def test_viewer_cannot_fetch_ai_context(self) -> None:
        self.create_user(
            email="ai.context.viewer@minisoc.local",
            full_name="AI Context Viewer",
            role_name="viewer",
            password="ViewerCtxPass123!",
        )
        headers = self.auth_headers(
            email="ai.context.viewer@minisoc.local",
            password="ViewerCtxPass123!",
        )

        response = self.client.get(
            "/api/ai/context/alert/ALT-9000",
            headers=headers,
        )

        self.assertEqual(response.status_code, 403, response.text)

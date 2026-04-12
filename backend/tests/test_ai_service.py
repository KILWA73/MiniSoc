from unittest import TestCase
from unittest.mock import MagicMock, patch

from app.services.ai_service import AIService


class AIServiceTests(TestCase):
    @patch("app.services.ai_service.requests.post")
    @patch("app.services.ai_service.settings")
    def test_ollama_uses_configured_base_url(self, mock_settings, mock_post) -> None:
        mock_settings.GROQ_API_KEY = ""
        mock_settings.GEMINI_API_KEY = ""
        mock_settings.OLLAMA_BASE_URL = "http://127.0.0.1:11500"

        mock_response = MagicMock()
        mock_response.json.return_value = {"response": "configured ollama"}
        mock_post.return_value = mock_response

        service = AIService()
        result = service._generate_ollama("Summarize this alert", "System prompt")

        self.assertEqual(result, "configured ollama")
        mock_post.assert_called_once()
        self.assertEqual(mock_post.call_args.args[0], "http://127.0.0.1:11500/api/generate")

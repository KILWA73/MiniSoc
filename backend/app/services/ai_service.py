import logging

import google.generativeai as genai
import requests
from groq import Groq
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.url_safety import validate_url_for_service
from app.repositories import conversations
from app.services import alert_service
from app.services import audit_service
from app.services import incident_service


logger = logging.getLogger(__name__)


class AIService:
    def __init__(self):
        self.groq_api_key = settings.GROQ_API_KEY
        self.gemini_api_key = settings.GEMINI_API_KEY
        self.ollama_base_url = settings.OLLAMA_BASE_URL.rstrip("/")

        self.groq_client = Groq(api_key=self.groq_api_key) if self.groq_api_key else None
        if self.gemini_api_key:
            genai.configure(api_key=self.gemini_api_key)
            self.gemini_model = genai.GenerativeModel("gemini-1.5-flash-latest")
        else:
            self.gemini_model = None

    def generate_chat_response(self, model: str, prompt: str, system_prompt: str | None = None) -> str:
        try:
            if model == "groq" and self.groq_client:
                return self._generate_groq(prompt, system_prompt)
            if model == "gemini" and self.gemini_model:
                return self._generate_gemini(prompt, system_prompt)
            if model == "ollama":
                return self._generate_ollama(prompt, system_prompt)
            logger.warning("Model %s unavailable, using mock provider.", model)
            return self._generate_mock(model, prompt)
        except Exception as exc:
            logger.error("Error accessing AI model %s: %s", model, exc)
            return "[ERROR] Failed to query the AI provider. Check provider configuration and server logs."

    def _generate_groq(self, prompt: str, system_prompt: str | None) -> str:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        chat_completion = self.groq_client.chat.completions.create(
            messages=messages,
            model="llama3-70b-8192",
            temperature=0.3,
        )
        return chat_completion.choices[0].message.content

    def _generate_gemini(self, prompt: str, system_prompt: str | None) -> str:
        full_prompt = f"System: {system_prompt}\n\nUser: {prompt}" if system_prompt else prompt
        response = self.gemini_model.generate_content(full_prompt)
        return response.text

    def _generate_ollama(self, prompt: str, system_prompt: str | None) -> str:
        response = requests.post(
            f"{validate_url_for_service(self.ollama_base_url, service_name='Ollama')}/api/generate",
            json={
                "model": "llama3",
                "prompt": prompt,
                "system": system_prompt or "",
                "stream": False,
            },
            timeout=20,
            allow_redirects=False,
        )
        response.raise_for_status()
        return response.json().get("response", "")

    def _generate_mock(self, model: str, prompt: str) -> str:
        return (
            f"[MOCK {model.upper()}] Context reviewed. "
            f"Primary recommendation: prioritize containment, verify impacted assets, and document remediation. "
            f"Request summary: {prompt[:180]}"
        )

    def _build_context_prompt(self, *, context_title: str, context_summary: str, user_prompt: str) -> str:
        return (
            "You are a SOC analyst assistant. Use the provided security context and answer with clear triage, "
            "impact, and remediation guidance.\n\n"
            f"Context Title: {context_title}\n"
            f"Context Summary:\n{context_summary}\n\n"
            f"Analyst Request:\n{user_prompt}"
        )

    def analyze_alert(
        self,
        db: Session,
        *,
        alert_id: str,
        user_id: str,
        model: str,
        prompt: str,
        system_prompt: str | None = None,
    ):
        alert = alert_service.get_alert(db, alert_id)
        context_summary = (
            f"Alert {alert.id}\n"
            f"Severity: {alert.severity}\n"
            f"Rule: {alert.rule}\n"
            f"Source: {alert.srcIp} -> {alert.dstIp}\n"
            f"Host: {alert.host}\n"
            f"Status: {alert.status}"
        )
        response = self.generate_chat_response(
            model=model,
            prompt=self._build_context_prompt(
                context_title=f"Alert {alert.id}",
                context_summary=context_summary,
                user_prompt=prompt,
            ),
            system_prompt=system_prompt,
        )
        conversation = conversations.create_conversation(
            db,
            user_id=user_id,
            context_type="alert",
            context_id=alert_id,
            model=model,
            prompt=prompt,
            response=response,
        )
        audit_service.write_audit_log(
            db,
            user_id=user_id,
            action="ai.alert_analysis",
            entity_type="alert",
            entity_id=alert_id,
            details={"model": model},
        )
        db.commit()
        return alert, conversation

    def analyze_incident(
        self,
        db: Session,
        *,
        incident_id: str,
        user_id: str,
        model: str,
        prompt: str,
        system_prompt: str | None = None,
    ):
        incident = incident_service.get_incident(db, incident_id)
        context_summary = (
            f"Incident {incident.id}\n"
            f"Severity: {incident.severity}\n"
            f"Status: {incident.status}\n"
            f"Title: {incident.title}\n"
            f"Description: {incident.description or 'N/A'}\n"
            f"Notes count: {len(incident.notes)}"
        )
        response = self.generate_chat_response(
            model=model,
            prompt=self._build_context_prompt(
                context_title=f"Incident {incident.id}",
                context_summary=context_summary,
                user_prompt=prompt,
            ),
            system_prompt=system_prompt,
        )
        conversation = conversations.create_conversation(
            db,
            user_id=user_id,
            context_type="incident",
            context_id=incident_id,
            model=model,
            prompt=prompt,
            response=response,
        )
        audit_service.write_audit_log(
            db,
            user_id=user_id,
            action="ai.incident_analysis",
            entity_type="incident",
            entity_id=incident_id,
            details={"model": model},
        )
        db.commit()
        return incident, conversation

    def chat(
        self,
        db: Session,
        *,
        user_id: str,
        context_type: str,
        context_id: str,
        model: str,
        prompt: str,
        system_prompt: str | None = None,
    ):
        response = self.generate_chat_response(model=model, prompt=prompt, system_prompt=system_prompt)
        conversation = conversations.create_conversation(
            db,
            user_id=user_id,
            context_type=context_type,
            context_id=context_id or "general",
            model=model,
            prompt=prompt,
            response=response,
        )
        audit_service.write_audit_log(
            db,
            user_id=user_id,
            action="ai.chat",
            entity_type=context_type,
            entity_id=context_id or "general",
            details={"model": model},
        )
        db.commit()
        return conversation


ai_layer = AIService()

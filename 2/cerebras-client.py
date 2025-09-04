#!/usr/bin/env python3
import os
from cerebras.cloud.sdk import Cerebras
from crewai import LLM

class CerebrasClient:
    def __init__(self):
        self.api_key = os.environ.get("CEREBRAS_API_KEY")
        if not self.api_key:
            raise ValueError("CEREBRAS_API_KEY environment variable is required")
        
        self.client = Cerebras(api_key=self.api_key)
        self.model = "llama-4-maverick-17b-128e-instruct"
    
    def get_llm(self) -> LLM:
        """Get CrewAI-compatible LLM instance using Cerebras"""
        return LLM(
            model=f"cerebras/{self.model}",
            api_key=self.api_key,
            base_url="https://api.cerebras.ai/v1",
            temperature=0.6,
            max_tokens=32768,
            top_p=0.9
        )
    
    def chat_completion(self, messages, stream=False):
        """Direct chat completion using Cerebras SDK"""
        return self.client.chat.completions.create(
            messages=messages,
            model=self.model,
            stream=stream,
            max_completion_tokens=32768,
            temperature=0.6,
            top_p=0.9
        )
    
    def stream_completion(self, messages):
        """Stream chat completion for real-time responses"""
        stream = self.client.chat.completions.create(
            messages=messages,
            model=self.model,
            stream=True,
            max_completion_tokens=32768,
            temperature=0.6,
            top_p=0.9
        )
        
        for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

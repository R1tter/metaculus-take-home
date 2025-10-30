from django.db import models


class Question(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.title


class Distribution(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='distributions')
    data = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Distribution for {self.question_id} at {self.created_at}"

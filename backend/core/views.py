from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Question, Distribution
from .serializers import (
    QuestionListCreateSerializer,
    QuestionDetailSerializer,
    DistributionSerializer,
)


class QuestionListCreateView(generics.ListCreateAPIView):
    queryset = Question.objects.order_by('-created_at')
    serializer_class = QuestionListCreateSerializer
    permission_classes = [AllowAny]


class QuestionRetrieveView(generics.RetrieveAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionDetailSerializer
    permission_classes = [AllowAny]


class DistributionCreateView(generics.CreateAPIView):
    queryset = Distribution.objects.all()
    serializer_class = DistributionSerializer
    permission_classes = [AllowAny]

from rest_framework import serializers
from .models import Question, Distribution


class DistributionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Distribution
        fields = ['id', 'question', 'data', 'created_at']
        read_only_fields = ['id', 'created_at']


class QuestionListCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'title', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class QuestionDetailSerializer(serializers.ModelSerializer):
    latest_distribution = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = ['id', 'title', 'description', 'created_at', 'latest_distribution']
        read_only_fields = ['id', 'created_at', 'latest_distribution']

    def get_latest_distribution(self, obj: Question):
        dist = obj.distributions.order_by('-created_at').first()
        if not dist:
            return None
        return DistributionSerializer(dist).data

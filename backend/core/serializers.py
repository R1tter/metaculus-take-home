from rest_framework import serializers
from .models import Question, Distribution


class DistributionPointSerializer(serializers.Serializer):
    x = serializers.FloatField()
    y = serializers.FloatField(min_value=0.0, max_value=1.0)


class DistributionSerializer(serializers.ModelSerializer):
    data = serializers.ListField(child=DistributionPointSerializer(), allow_empty=False)

    class Meta:
        model = Distribution
        fields = ['id', 'question', 'data', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate(self, attrs):
        # ensure x domain and structure
        data = attrs.get('data')
        for point in data:
            x = point.get('x')
            y = point.get('y')
            if x is None or y is None:
                raise serializers.ValidationError('Each point must include x and y.')
            if not (0 <= x <= 100):
                raise serializers.ValidationError('x must be within [0, 100].')
            # y bounds are already enforced by field min/max
        return attrs


class QuestionListCreateSerializer(serializers.ModelSerializer):
    title = serializers.CharField(allow_blank=False, max_length=255)

    class Meta:
        model = Question
        fields = ['id', 'title', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_title(self, value: str):
        if not value or not value.strip():
            raise serializers.ValidationError('Title is required.')
        return value.strip()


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

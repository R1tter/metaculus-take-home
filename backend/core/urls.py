from django.urls import path
from .views import QuestionListCreateView, QuestionRetrieveView, DistributionCreateView

urlpatterns = [
    path('questions', QuestionListCreateView.as_view(), name='question-list-create'),
    path('questions/<int:pk>', QuestionRetrieveView.as_view(), name='question-detail'),
    path('distributions', DistributionCreateView.as_view(), name='distribution-create'),
]

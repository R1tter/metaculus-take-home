from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status

from .models import Question, Distribution


class QuestionAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_create_question_success(self):
        resp = self.client.post(reverse('question-list-create'), {"title": "Test question"}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Question.objects.count(), 1)
        self.assertEqual(Question.objects.first().title, "Test question")

    def test_create_question_requires_title(self):
        resp = self.client.post(reverse('question-list-create'), {"title": "   "}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('title', resp.data)

    def test_list_questions(self):
        Question.objects.create(title="Q1")
        Question.objects.create(title="Q2")
        resp = self.client.get(reverse('question-list-create'))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(resp.data), 2)

    def test_question_detail_includes_latest_distribution(self):
        q = Question.objects.create(title="Has dist")
        Distribution.objects.create(question=q, data=[{"x": 0, "y": 0.1}])
        resp = self.client.get(reverse('question-detail', kwargs={"pk": q.id}))
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIn('latest_distribution', resp.data)
        self.assertIsNotNone(resp.data['latest_distribution'])


class DistributionAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.question = Question.objects.create(title="With distribution")

    def test_create_distribution_success(self):
        payload = {"question": self.question.id, "data": [{"x": 0, "y": 0.0}, {"x": 50, "y": 0.5}]}
        resp = self.client.post(reverse('distribution-create'), payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Distribution.objects.filter(question=self.question).count(), 1)

    def test_create_distribution_invalid_bounds(self):
        payload = {"question": self.question.id, "data": [{"x": 150, "y": 0.5}]}
        resp = self.client.post(reverse('distribution-create'), payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_create_distribution_requires_points(self):
        payload = {"question": self.question.id, "data": []}
        resp = self.client.post(reverse('distribution-create'), payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

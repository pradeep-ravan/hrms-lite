"""
REST API views for Employee and Attendance.
"""
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from django.shortcuts import get_object_or_404
from .models import Employee, Attendance
from .serializers import (
    EmployeeSerializer,
    AttendanceSerializer,
    AttendanceCreateSerializer,
)


def success_response(data=None, message=None, status_code=status.HTTP_200_OK):
    payload = {'success': True}
    if message:
        payload['message'] = message
    if data is not None:
        payload['data'] = data
    return Response(payload, status=status_code)


class EmployeeViewSet(ModelViewSet):
    """CRUD for employees. List, Create, Retrieve, Delete (no update per requirements)."""
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer
    lookup_url_kwarg = 'id'
    http_method_names = ['get', 'post', 'delete', 'head', 'options']

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return success_response(serializer.data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(serializer.data, status_code=status.HTTP_201_CREATED)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return success_response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return success_response(message='Employee deleted successfully.')

    def update(self, request, *args, **kwargs):
        return Response(
            {'success': False, 'message': 'Method not allowed.', 'error': {'detail': 'Updates not supported.'}},
            status=status.HTTP_405_METHOD_NOT_ALLOWED
        )

    def partial_update(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)


class AttendanceViewSet(ModelViewSet):
    """Mark and view attendance."""
    queryset = Attendance.objects.select_related('employee').all()
    serializer_class = AttendanceSerializer
    lookup_url_kwarg = 'id'
    http_method_names = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return AttendanceCreateSerializer
        return AttendanceSerializer

    def list(self, request, *args, **kwargs):
        employee_id = request.query_params.get('employee_id')
        date = request.query_params.get('date')
        qs = self.get_queryset()
        if employee_id:
            qs = qs.filter(employee__employee_id=employee_id)
        if date:
            qs = qs.filter(date=date)
        serializer = self.get_serializer(qs, many=True)
        return success_response(serializer.data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return success_response(
            AttendanceSerializer(serializer.instance).data,
            status_code=status.HTTP_201_CREATED
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return success_response(serializer.data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.delete()
        return success_response(message='Attendance record deleted.')

    @action(detail=False, url_path='by-employee/(?P<employee_id>[^/.]+)', methods=['get'])
    def by_employee(self, request, employee_id=None):
        """List attendance records for a specific employee."""
        employee = get_object_or_404(Employee, employee_id=employee_id)
        date_filter = request.query_params.get('date')
        qs = Attendance.objects.filter(employee=employee).select_related('employee').order_by('-date')
        if date_filter:
            qs = qs.filter(date=date_filter)
        serializer = AttendanceSerializer(qs, many=True)
        return success_response(serializer.data)

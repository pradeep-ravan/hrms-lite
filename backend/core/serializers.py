"""
REST serializers with validation.
"""
import re
from rest_framework import serializers
from .models import Employee, Attendance


def validate_email_format(value):
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, value):
        raise serializers.ValidationError('Enter a valid email address.')
    return value


class EmployeeSerializer(serializers.ModelSerializer):
    """Serializer for Employee with validation."""
    class Meta:
        model = Employee
        fields = ['id', 'employee_id', 'full_name', 'email', 'department', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_employee_id(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('Employee ID is required.')
        return value

    def validate_full_name(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('Full name is required.')
        return value

    def validate_email(self, value):
        value = (value or '').strip().lower()
        if not value:
            raise serializers.ValidationError('Email is required.')
        validate_email_format(value)
        return value

    def validate_department(self, value):
        value = (value or '').strip()
        if not value:
            raise serializers.ValidationError('Department is required.')
        return value

    def create(self, validated_data):
        if Employee.objects.filter(employee_id=validated_data['employee_id']).exists():
            raise serializers.ValidationError({
                'employee_id': 'An employee with this Employee ID already exists.'
            })
        if Employee.objects.filter(email__iexact=validated_data['email']).exists():
            raise serializers.ValidationError({
                'email': 'An employee with this email already exists.'
            })
        return super().create(validated_data)


class AttendanceSerializer(serializers.ModelSerializer):
    """Serializer for Attendance."""
    employee_id = serializers.CharField(source='employee.employee_id', read_only=True)
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)

    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'employee_id', 'employee_name', 'date', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_date(self, value):
        if not value:
            raise serializers.ValidationError('Date is required.')
        return value

    def validate_status(self, value):
        if value not in (Attendance.Status.PRESENT, Attendance.Status.ABSENT):
            raise serializers.ValidationError('Status must be "Present" or "Absent".')
        return value

    def validate(self, attrs):
        employee = attrs.get('employee')
        date = attrs.get('date')
        if employee and date:
            existing = Attendance.objects.filter(employee=employee, date=date)
            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)
            if existing.exists():
                raise serializers.ValidationError({
                    'date': f'Attendance for this employee on {date} already exists.'
                })
        return attrs


class AttendanceCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating attendance (no nested employee display)."""
    class Meta:
        model = Attendance
        fields = ['id', 'employee', 'date', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_status(self, value):
        if value not in (Attendance.Status.PRESENT, Attendance.Status.ABSENT):
            raise serializers.ValidationError('Status must be "Present" or "Absent".')
        return value

    def validate(self, attrs):
        employee = attrs.get('employee')
        date = attrs.get('date')
        if employee and date:
            existing = Attendance.objects.filter(employee=employee, date=date)
            if self.instance:
                existing = existing.exclude(pk=self.instance.pk)
            if existing.exists():
                raise serializers.ValidationError({
                    'date': f'Attendance for this employee on {date} already exists.'
                })
        return attrs

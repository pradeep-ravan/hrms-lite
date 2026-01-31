"""
Custom exception handling for consistent API responses.
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def _first_error_message(data):
    if isinstance(data, dict):
        if 'detail' in data:
            return data['detail'] if isinstance(data['detail'], str) else 'Validation error.'
        for v in data.values():
            msg = _first_error_message(v)
            if msg:
                return msg
    if isinstance(data, list) and data:
        return data[0] if isinstance(data[0], str) else str(data[0])
    return 'Request failed.'


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        data = {'success': False, 'error': response.data}
        data['message'] = _first_error_message(response.data)
        return Response(data, status=response.status_code)
    return response

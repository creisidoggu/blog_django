from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    user = authenticate(username=username, password=password)
    
    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
            }
        })
    
    return Response(
        {'error': 'Credenciales inválidas'}, 
        status=status.HTTP_401_UNAUTHORIZED
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    return Response({'message': 'Logout exitoso'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_info(request):
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_request(request):
    email = request.data.get('email')
    
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        # Por seguridad, no revelamos si el email existe o no
        return Response({
            'message': 'Si el email existe, recibirás instrucciones para resetear tu contraseña.'
        })
    
    # Generar token
    token = default_token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    
    # En desarrollo, el link se mostrará en la consola
    # En producción, deberías enviar un email real
    reset_link = f"http://localhost:5173/reset-password/{uid}/{token}"
    
    # Enviar email (en desarrollo se muestra en consola)
    send_mail(
        'Resetear Contraseña - Mi Blog',
        f'Hola {user.username},\n\n'
        f'Has solicitado resetear tu contraseña.\n\n'
        f'Haz clic en el siguiente enlace para resetear tu contraseña:\n'
        f'{reset_link}\n\n'
        f'Si no solicitaste esto, ignora este email.\n\n'
        f'Este enlace expirará en 24 horas.',
        settings.DEFAULT_FROM_EMAIL if hasattr(settings, 'DEFAULT_FROM_EMAIL') else 'noreply@miblog.com',
        [user.email],
        fail_silently=False,
    )
    
    return Response({
        'message': 'Si el email existe, recibirás instrucciones para resetear tu contraseña.'
    })

@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm(request, uidb64, token):
    new_password = request.data.get('password')
    
    if not new_password:
        return Response(
            {'error': 'Se requiere una nueva contraseña'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = User.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response(
            {'error': 'Enlace inválido'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not default_token_generator.check_token(user, token):
        return Response(
            {'error': 'El enlace ha expirado o es inválido'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Cambiar la contraseña
    user.set_password(new_password)
    user.save()
    
    return Response({
        'message': 'Tu contraseña ha sido cambiada exitosamente. Ya puedes iniciar sesión.'
    })
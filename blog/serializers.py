from rest_framework import serializers
from .models import Post
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']

class PostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    image = serializers.ImageField(required=False, allow_null=True)
    
    class Meta:
        model = Post
        fields = ['id', 'title', 'content', 'image', 'author', 'created_at', 'updated_at', 'published']
    
    def update(self, instance, validated_data):
        # Si se envía image=null, eliminar la imagen
        if 'image' in validated_data and validated_data['image'] is None:
            if instance.image:
                instance.image.delete(save=False)
        
        return super().update(instance, validated_data)
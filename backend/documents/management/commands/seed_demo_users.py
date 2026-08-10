from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from rest_framework.authtoken.models import Token

DEMO_USERS = [
    ('shayan', 'shayan-dev-pass'),
    ('ahmed', 'ahmed-dev-pass'),
]


class Command(BaseCommand):
    help = 'Creates a couple of demo users (with auth tokens) for local API testing.'

    def handle(self, *args, **options):
        for username, password in DEMO_USERS:
            user, created = User.objects.get_or_create(username=username)
            if created:
                user.set_password(password)
                user.save()
            token, _ = Token.objects.get_or_create(user=user)
            status = 'created' if created else 'already exists'
            self.stdout.write(f'{username} ({status}) - token: {token.key}')

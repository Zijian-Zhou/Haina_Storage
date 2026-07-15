from django.apps import AppConfig


class StrosysConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'strosys'

    def ready(self):
        from django.conf import settings
        import os

        os.makedirs(settings.CACHE_LOC, exist_ok=True)
        os.makedirs(settings.BLOCKS_LOC, exist_ok=True)

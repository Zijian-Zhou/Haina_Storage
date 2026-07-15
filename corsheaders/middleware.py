from django.conf import settings
from django.utils.deprecation import MiddlewareMixin


class CorsMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        origin = request.META.get("HTTP_ORIGIN")
        allow_all = getattr(settings, "CORS_ORIGIN_ALLOW_ALL", False)
        allow_credentials = getattr(settings, "CORS_ALLOW_CREDENTIALS", False)

        if allow_all:
            response["Access-Control-Allow-Origin"] = origin if origin and allow_credentials else "*"
        elif origin in getattr(settings, "CORS_ORIGIN_WHITELIST", ()):
            response["Access-Control-Allow-Origin"] = origin

        if "Access-Control-Allow-Origin" in response:
            response["Access-Control-Allow-Methods"] = ", ".join(getattr(settings, "CORS_ALLOW_METHODS", ("GET", "POST")))
            response["Access-Control-Allow-Headers"] = ", ".join(getattr(settings, "CORS_ALLOW_HEADERS", ()))
            if allow_credentials:
                response["Access-Control-Allow-Credentials"] = "true"

        return response


class CorsPostCsrfMiddleware(CorsMiddleware):
    pass

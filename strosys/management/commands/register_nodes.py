from django.core.management.base import BaseCommand

from strosys.models import Nodes


class Command(BaseCommand):
    help = "Add storage nodes (host:port) to strosys_nodes, marking them alive."

    def add_arguments(self, parser):
        parser.add_argument("names", nargs="+", help="node addresses, e.g. 192.168.1.2:8000")

    def handle(self, *args, names, **options):
        for name in (n.strip() for n in names):
            if not name:
                continue
            node = Nodes.objects.filter(name=name).first()
            if node is None:
                Nodes.objects.create(name=name, is_alive=1)
                self.stdout.write("added node %s" % name)
            elif node.is_alive != 1:
                node.is_alive = 1
                node.save(update_fields=["is_alive"])
                self.stdout.write("re-enabled node %s" % name)
            else:
                self.stdout.write("node %s already registered" % name)

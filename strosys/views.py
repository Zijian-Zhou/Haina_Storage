import asyncio
import base64
import ctypes
import json
import os
import platform
import random
import threading
import re
import time

from django.db import IntegrityError
from django.http import HttpResponse
from django.http import JsonResponse
from django.shortcuts import render
from django.views import View
import requests

from HNS_DFS.cross_headers import get_token
from HNS_DFS.settings import BASE_DIR, CACHE_LOC, SELF_NAME
from strosys.models import Block_file_map, Nodes
from strosys.sm3 import sm3

# Create your views here.
MISTAKE_HASH = "0000000000000000000000000000000000000000000000000000000000000000"
HASH_PATTERN = re.compile(r"^[0-9A-Fa-f]{64}$")
# Page tokens are only used by the front end to query /checkblock/.
PAGE_TOKEN_PATH = "/checkblock/"


def error_response(code, message, status=400):
    return JsonResponse({"code": code, "mess": message}, status=status)


def parse_number(value):
    if isinstance(value, bool):
        raise ValueError("boolean is not a number")
    return float(value)


def parse_post_data(request):
    try:
        return json.loads(request.POST["data"])
    except (KeyError, json.JSONDecodeError):
        return None


# template for class
class test(View):

    def get(self, rerquest):
        token = get_token(rerquest)
        return render(rerquest, "pages/test.html", {"d_csrf_token": token})

    def post(self, request):
        pass


class disk_test(View):

    def get(self, rerquest):
        token = get_token(rerquest, PAGE_TOKEN_PATH)
        return render(rerquest, "pages/disk.html",
                      {"d_csrf_token": token, "test": [x for x in range(random.randint(1, 100))]})

    def post(self, request):
        pass


class login(View):

    def get(self, request):
        token = get_token(request, PAGE_TOKEN_PATH)
        return render(request, "pages/login.html", {"d_csrf_token": token})

    def post(self, request):
        pass


class find_block(View):

    def get(self, request):
        token = get_token(request)
        return HttpResponse(json.dumps({"token": token}))

    def post(self, request):
        print("re66:", request.POST)
        res = parse_post_data(request)
        if res is None:
            return error_response(-1, "Invalid request data")
        try:
            block_hash = res["block"]
            code = int(res["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid block query parameters")
        """
            code: int # the block-ask source address
                # value:
                    0: register
                    1: normal
        """
        maps = Block_file_map.objects.filter(hash=block_hash)
        """
            local_flag: Flag of block's existence
                # value:
                    False Dose not exist
                    Ture: Exist
            network_flag: Flag of block's existence
                # value:
                    False Dose not exist
                    Ture: Exist
            loc: the node where store the block
                # value:
                    string: Domain
        """
        local_flag = False
        network_flag = False
        loc = None
        if maps.count() != 0:
            local_flag = True
            loc = SELF_NAME

        if local_flag is False:
            network_flag, loc = self.network_find(block_hash)

        """
            return code (int)
                # value:
                    1: The block exists
                    0: The block dose not exists
        """
        if local_flag:
            if code == 0:
                return HttpResponse(json.dumps({"code": 1}))
            return HttpResponse(json.dumps({"code": 1, "loc": loc}))
        elif network_flag:
            if code == 0:
                return HttpResponse(json.dumps({"code": 1}))
            return HttpResponse(json.dumps({"code": 1, "loc": loc}))
        return HttpResponse(json.dumps({"code": 0}))

    def network_find(self, block_hash):
        nodes = Nodes.objects.filter()
        url = "http://%s/checkblock/find/"
        flag = False
        loc = None
        for i in nodes:
            if i.is_alive == 1 and i.name != SELF_NAME:
                try:
                    req = requests.get(url % i.name, timeout=3)
                    if req.status_code != 200:
                        print(req.content)
                        continue
                    token = json.loads(req.content)["token"]
                    req = requests.post(
                        url % i.name,
                        {"csrfmiddlewaretoken": token, "data": json.dumps({"block": block_hash, "code": 0})},
                        timeout=3,
                    )
                    if req.status_code != 200:
                        continue
                    res = json.loads(req.content)
                except (requests.RequestException, KeyError, json.JSONDecodeError):
                    continue
                if res.get("code") == 1:
                    flag = True
                    loc = i.name
                    break
        return flag, loc


class find_block_network(View):

    def get(self, request):
        token = get_token(request)
        return HttpResponse(json.dumps({"token": token}))

    def post(self, request):
        res = parse_post_data(request)
        if res is None:
            return error_response(-1, "Invalid request data")
        print(res)
        try:
            code = int(res["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid operation code")
        """
            code: option code (int)
                # value:
                    0: search_block
                        return 0 # do not exist
                        return 1 # exist
        """
        if code == 0:
            try:
                hash = res["block"]
            except KeyError:
                return error_response(-1, "Missing block")
            dbi = Block_file_map.objects.filter(hash=hash)
            if dbi.count() == 1:
                return HttpResponse(json.dumps({"code": 1}))
        return HttpResponse(json.dumps({"code": 0}))


class upload(View):

    def get(self, request, op_name=""):
        if op_name == "get_token":
            token = get_token(request)
            return HttpResponse(json.dumps({"token": token}))
        return error_response(-1, "Unknown operation", status=404)

    def post(self, request, op_name=""):
        res = parse_post_data(request)
        if not isinstance(res, dict):
            return error_response(-1, "Invalid request data")
        try:
            code = int(res["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid operation code")
        """
            code: int # the block upload method
                # value:
                    0: register
                    1: check_block 
                        # input param: token, check_sum
        """
        if code == 0:
            execution_token = request.POST.get("execution-token")
            if not execution_token:
                return error_response(1, "Missing execution token")
            file_path = None
            try:
                # block = request.FILES.get('block')
                sm3c = sm3()
                block = json.loads(request.POST["block"])
                block = block["block"]
                # A Uint8Array is serialized as {"0": b0, "1": b1, ...}.
                if isinstance(block, dict):
                    block = [block[k] for k in sorted(block, key=int)]
                block_bytes = bytes(block)
                timestamp = time.localtime(time.time())
                timestamp = str(timestamp) + str(random.randint(1, 0xFFFFFFFFFFFFFFFFFFFFFFF))
                timestamp = sm3c.cal_sm3(timestamp)
                mis = 0
                while timestamp == MISTAKE_HASH and mis < 10:
                    timestamp = sm3c.cal_sm3(timestamp)
                    mis += 1
                os.makedirs(CACHE_LOC, exist_ok=True)
                file_path = os.path.join(CACHE_LOC, timestamp)
                with open(file_path, "wb") as f:
                    f.write(block_bytes)
                """
                    return: code (int)
                        # value:
                            0: Block transfered successfully
                            1: Process Damaged
                """
            except (KeyError, json.JSONDecodeError, OSError, TypeError, ValueError) as e:
                if file_path and os.path.isfile(file_path):
                    os.remove(file_path)
                return error_response(1, "Block transfer failed: %s" % e)
            get_hash = sm3().get_block_hash(file_path)
            try:
                Block_file_map.objects.create(hash=get_hash, path=file_path, token=execution_token)
            except IntegrityError:
                os.remove(file_path)
                return error_response(1, "Block already exists", status=409)
            return HttpResponse(
                json.dumps({"code": 0, "token": timestamp, "checksum": get_hash}))
        elif code == 1:
            # try:
            try:
                sm3c = sm3()
                token = res["token"]
                get_hash = res["check_sum"]
            except KeyError:
                return error_response(-1, "Missing check parameters")
            # The token is the SM3 file name issued by the register step; never
            # let it escape the cache directory.
            if not isinstance(token, str) or not HASH_PATTERN.match(token):
                return HttpResponse(json.dumps({"code": 2, "mess": "The token dose not exist !"}))
            file_path = os.path.join(CACHE_LOC, token)
            """
                return: code (int)
                    # value:
                        0: Integration of uploading is right
                        1: Block Damaged
                        2: The token dose not exist
            """
            if os.path.isfile(file_path):
                token = sm3c.cal_sm3(token)
                mis = 0
                while token == MISTAKE_HASH and mis < 10:
                    token = sm3c.cal_sm3(token)
                    mis += 1
                cal_hash = sm3c.cal_block_hash(file_path, token)
                mis = 0
                while cal_hash == MISTAKE_HASH and mis < 10:
                    cal_hash = sm3c.cal_block_hash(file_path, token)
                    mis += 1
                time.sleep(0.2)
                if cal_hash == get_hash:
                    return HttpResponse(json.dumps({"code": 0}))
                print("cal", len(cal_hash), cal_hash, "get", get_hash, "token", token)
                return HttpResponse(json.dumps({"code": 1}))
            return HttpResponse(json.dumps({"code": 2, "mess": "The token dose not exist !"}))

        return HttpResponse(json.dumps({"code": -1}))


class campaigm:
    def __init__(self, k=1):
        self.Followers = Nodes.objects.filter(is_alive=1)
        self.threads = []
        self.res = []
        self.k = k

    def vote(self, i, size):
        url = "http://%s/election/"
        try:
            ans = requests.get(url % i.name, timeout=3)
            cookies = ans.cookies
            token = json.loads(ans.content)['token']
            data = {"csrfmiddlewaretoken": token, "data": json.dumps({"code": 1, "size": size})}
            print(data)
            start_time = time.time()
            ans = requests.post(url % i.name, data=data, cookies=cookies, timeout=3)
            recv_time = time.time()
            print("ans", ans)
            ans = json.loads(ans.content)
            if ans.get("acceptance") != 1:
                return
            space = float(ans["space"]) / (1024 * 1024 * 1024)
        except (requests.RequestException, KeyError, TypeError, ValueError, AttributeError):
            return
        rtt = recv_time - start_time
        if rtt < 1:
            value = space * self.k
        else:
            value = self.k * space / rtt
        self.res.append({"node": i.name, "value": value})

    def sort(self):
        return sorted(self.res, key=lambda item: item["value"], reverse=True)

    def campaign(self, size):

        for i in self.Followers:
            if i.name != SELF_NAME:
                td = threading.Thread(target=self.vote, kwargs={"i": i, "size": size})
                self.threads.append(td)
                td.start()

        for t in self.threads:
            t.join()

        return self.sort()


class election(View):
    def get(self, request):
        token = get_token(request)
        return HttpResponse(json.dumps({"token": token}))

    def post(self, request):
        print(request.POST)
        res = parse_post_data(request)
        if res is None:
            return error_response(-1, "Invalid request data")
        try:
            code = int(res["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid operation code")
        """
            code: the option code
                # value:
                    0: campaign a election
                    1: participate in a election
        """
        if code == 0:
            try:
                size = parse_number(res["size"])
            except (KeyError, TypeError, ValueError):
                return error_response(-1, "Missing or invalid election size")
            cmp = campaigm()
            res = cmp.campaign(size)
            return HttpResponse(json.dumps(res))
        elif code == 1:
            try:
                size = parse_number(res["size"])
            except (KeyError, TypeError, ValueError):
                return error_response(-1, "Missing or invalid election size")
            freespace = self.get_free_space_mb(CACHE_LOC)
            if size < freespace:
                return HttpResponse(json.dumps({"acceptance": 1, "space": freespace}))
            return HttpResponse(json.dumps({"acceptance": 0}))
        return error_response(-1, "Unknown operation code")

    def get_free_space_mb(self, folder):
        if platform.system() == 'Windows':
            free_bytes = ctypes.c_ulonglong(0)
            ctypes.windll.kernel32.GetDiskFreeSpaceExW(ctypes.c_wchar_p(folder), None, None, ctypes.pointer(free_bytes))
            return free_bytes.value
        else:
            st = os.statvfs(folder)
            return st.f_bavail * st.f_frsize


class nodes(View):
    def get(self, request, op_name=""):
        if op_name == "":
            nodes = Nodes.objects.filter()
            res = {}
            cnt = 0
            for i in nodes:
                if i.is_alive == 1:
                    res["%d" % cnt] = i.name
                    cnt += 1
            res["nums"] = cnt
            return HttpResponse(json.dumps(res))
        elif op_name == "get_token":
            token = get_token(request)
            return HttpResponse(json.dumps({"token": token}))
        return error_response(-1, "Unknown operation", status=404)

    def post(self, request, op_name=""):
        res = parse_post_data(request)
        if res is None:
            return error_response(-1, "Invalid request data")
        try:
            code = int(res["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid operation code")
        """
            code : option code (int)
                # value:
                    0: check the Node File Hash
                        # return:
                            code: 1 : successful
                                NFH: The hash of Node File
                            code 0 :  error
        """
        if code == 0:
            try:
                nodes = Nodes.objects.all().order_by("name").values()
                sm3c = sm3()
                res = {}
                cnt = 0
                for i in nodes:
                    res["%d" % cnt] = {"name": i["name"], "active_status": i["is_alive"]}
                    cnt += 1
                NF_HASH = sm3c.cal_sm3(json.dumps(res))
                return HttpResponse(json.dumps({"code": 1, "NFH": NF_HASH}))
            except Exception:
                return HttpResponse(json.dumps({"code": 0}))
        return error_response(-1, "Unknown operation code")


class download(View):
    def get(self, request):
        token = get_token(request)
        return HttpResponse(json.dumps({"token": token}))

    def post(self, request):
        print(request.POST)
        try:
            data = json.loads(request.POST["data"])
        except (KeyError, json.JSONDecodeError):
            return error_response(-1, "Invalid request data")
        print(data)
        try:
            code = int(data["code"])
        except (KeyError, TypeError, ValueError):
            return error_response(-1, "Invalid operation code")
        """
            code: option code:
                #value 0:
                    :param block
                    return the corresponding block of the hash
        """
        if code == 0:
            try:
                block = Block_file_map.objects.get(hash=data["block"])
            except (KeyError, Block_file_map.DoesNotExist):
                return error_response(2, "Block does not exist", status=404)
            path = block.path
            try:
                with open(path, "rb") as f:
                    buf = f.read()
            except OSError:
                return error_response(3, "Block file is unavailable", status=404)
            response = HttpResponse(buf, content_type='application/octet-stream')
            response["processData"] = "false"
            return response
        return HttpResponse("ok")


class delete_block(View):
    def get(self, request):
        token = get_token(request)
        return HttpResponse(json.dumps({"token": token}))

    def post(self, request):
        print(request.POST)
        try:
            data = json.loads(request.POST["data"])
            code = int(data["code"])
        except (KeyError, json.JSONDecodeError, TypeError, ValueError):
            return error_response(-1, "Invalid request data")
        if code == 0:
            print("get in")
            try:
                block = data["block"]
                execution = data["execution"]
            except KeyError:
                return error_response(-1, "Missing delete parameters")
            if not isinstance(block, str) or not isinstance(execution, str):
                return error_response(-1, "Invalid delete parameters")
            execution = sm3().cal_sm3(execution)
            cnt = 0;
            while execution == MISTAKE_HASH and cnt < 20:
                execution = sm3().cal_sm3(data["execution"])
                cnt += 1
            if(self.delete_block_phy(block, execution)):
                return HttpResponse(json.dumps({"code": 0}))
        return HttpResponse(json.dumps({"code": 1}))

    def delete_block_phy(self, hash, execution):
        try:
            blockinf = Block_file_map.objects.get(hash=hash)
        except Block_file_map.DoesNotExist:
            return False
        print(blockinf.token, execution, str(blockinf.token) == str(execution))
        if str(blockinf.token) == str(execution):
            try:
                if os.path.exists(blockinf.path):
                    os.remove(blockinf.path)
                blockinf.delete()
                return True
            except BaseException as e:
                print(e)
                return False
        return False

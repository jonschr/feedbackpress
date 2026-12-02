<?php
// Run via wp --user=<administrator> eval-file. All remote HTTP is intercepted.
use FeedbackPress\API;
use FeedbackPress\Service;
use FeedbackPress\Log;
if (!current_user_can('manage_options')) throw new RuntimeException('Administrator required.');
$generation=get_option('feedbackpress_poll_generation_v1',false);$log=get_option(Log::KEY,false);$user=get_current_user_id();$keys=[];$calls=0;
$connection=fn()=>Service::pack(['project'=>wp_generate_uuid4(),'token'=>'fixture-site-token','manager'=>'fixture-manager-token','service'=>'https://poll-cache.example.test','site_url'=>Service::home()]);
// Stable fixture scope for the duration of this request.
$value=$connection();$connection=fn()=>$value;
$settings=fn()=>['mode'=>'everyone'];
$http=function($pre,$args,$url)use(&$calls){if(!str_starts_with($url,'https://poll-cache.example.test/'))throw new RuntimeException('Unexpected outbound request blocked.');$calls++;return ['response'=>['code'=>200],'headers'=>[],'body'=>wp_json_encode(['counts'=>[['issue_id'=>'fixture','count'=>1]]])];};
$track=function($name)use(&$keys){if(str_starts_with($name,'_transient_fp_poll_'))$keys[]=substr($name,strlen('_transient_'));};
add_filter('pre_option_'.Service::OPTION,$connection);add_filter('pre_option_feedbackpress_settings',$settings);add_filter('pre_http_request',$http,10,3);add_action('added_option',$track);
$check=function($ok,$message){if(!$ok)throw new RuntimeException($message);};
try{
 $get=fn()=>rest_do_request(new WP_REST_Request('GET','/feedbackpress/v1/reply-counts'));
 $check($get()->get_status()===200&&$get()->get_status()===200&&$calls===1,'Native repeated reads not coalesced.');
 Service::request('POST','/fixture',[]);$get();$check($calls===3,'Actual site mutation failed to invalidate.');
 Service::manager('POST','/fixture',[]);$get();$check($calls===5,'Actual manager mutation failed to invalidate.');
 wp_set_current_user(0);$check($get()->get_status()===403&&$calls===5,'Guest accessed authenticated cache.');
 echo "PASS native REST permissions/cache reuse, real Service request/manager mutation invalidation, and guest denial without HTTP.\n";
}finally{
 wp_set_current_user($user);remove_filter('pre_http_request',$http,10);remove_filter('pre_option_'.Service::OPTION,$connection);remove_filter('pre_option_feedbackpress_settings',$settings);remove_action('added_option',$track);
 foreach(array_unique($keys)as$key)delete_transient($key);
 if($generation===false)delete_option('feedbackpress_poll_generation_v1');else update_option('feedbackpress_poll_generation_v1',$generation,false);
 if($log===false)delete_option(Log::KEY);else update_option(Log::KEY,$log,false);
}
